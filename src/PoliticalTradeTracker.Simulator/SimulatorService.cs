using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Core.Entities;
using PoliticalTradeTracker.Core.Interfaces;
using PoliticalTradeTracker.Core.Models;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Simulator;

public class SimulatorService : ISimulatorService
{
    private readonly AppDbContext _db;

    public SimulatorService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<SimulatorResult> SimulatePoliticianAsync(Guid politicianId)
    {
        var politician = await _db.Politicians
            .FirstOrDefaultAsync(p => p.Id == politicianId);

        if (politician is null)
            throw new Exception($"Politician {politicianId} not found");

        var trades = await _db.PoliticianTrades
            .Where(t => t.PoliticianId == politicianId
                        && t.Ticker != null
                        && (t.TradeType == "purchase" || t.TradeType == "sale"))
            .OrderBy(t => t.FiledDate)
            .ToListAsync();

        if (!trades.Any())
            return new SimulatorResult
            {
                PoliticianId = politicianId,
                PoliticianName = politician.Name,
                TotalReturn = 0,
                SpyReturn = 0,
                Alpha = 0
            };

        var tickers = trades.Select(t => t.Ticker!).Distinct().ToList();
        if (!tickers.Contains("SPY")) tickers.Add("SPY");

        // Load all prices for relevant tickers
        var allPrices = await _db.Prices
            .Where(p => tickers.Contains(p.Ticker))
            .ToListAsync();

        var pricesByTicker = allPrices
            .GroupBy(p => p.Ticker)
            .ToDictionary(g => g.Key, g => g.OrderBy(p => p.Date).ToList());

        var positions = new List<SimulatorPosition>();
        var snapshots = new List<SimulatorSnapshot>();

        // Get date range
        var startDate = trades.First().FiledDate.AddDays(1);
        var endDate = DateOnly.FromDateTime(DateTime.UtcNow);

        // Get SPY prices for benchmark
        var spyPrices = pricesByTicker.GetValueOrDefault("SPY", new List<Price>());
        var spyStart = GetPriceOnOrAfter(spyPrices, startDate);

        decimal portfolioValue = 10000m; // Start with $10k notional
        decimal spyValue = 10000m;

        // Process each trade
        foreach (var trade in trades)
        {
            if (trade.Ticker is null) continue;

            var entryDate = trade.FiledDate.AddDays(1);
            var tickerPrices = pricesByTicker.GetValueOrDefault(trade.Ticker, new List<Price>());

            var entryPrice = GetPriceOnOrAfter(tickerPrices, entryDate);
            var currentPrice = tickerPrices.LastOrDefault()?.Close ?? 0;

            if (entryPrice == 0 || currentPrice == 0) continue;

            // Use midpoint of amount range as position size
            var positionSize = GetPositionSize(trade);
            var tradeReturn = trade.TradeType == "purchase"
                ? (currentPrice - entryPrice) / entryPrice
                : (entryPrice - currentPrice) / entryPrice;

            positions.Add(new SimulatorPosition
            {
                Ticker = trade.Ticker,
                TradeType = trade.TradeType,
                EntryDate = entryDate,
                EntryPrice = entryPrice,
                CurrentPrice = currentPrice,
                PositionSize = positionSize,
                Return = tradeReturn
            });
        }

        // Calculate total weighted return
        var totalPositionSize = positions.Sum(p => p.PositionSize);
        var weightedReturn = totalPositionSize > 0
            ? positions.Sum(p => p.Return * (p.PositionSize / totalPositionSize))
            : 0;

        // Calculate SPY return over same period
        var spyStartPrice = GetPriceOnOrAfter(spyPrices, startDate);
        var spyEndPrice = spyPrices.LastOrDefault()?.Close ?? 0;
        var spyReturn = spyStartPrice > 0
            ? (spyEndPrice - spyStartPrice) / spyStartPrice
            : 0;

        // Store snapshots
        await StoreSnapshotsAsync(politicianId, startDate, endDate, pricesByTicker, trades, spyPrices);

        return new SimulatorResult
        {
            PoliticianId = politicianId,
            PoliticianName = politician.Name,
            TotalReturn = weightedReturn,
            SpyReturn = spyReturn,
            Alpha = weightedReturn - spyReturn,
            Positions = positions
        };
    }

    public async Task SimulateAllPoliticiansAsync()
    {
        var politicians = await _db.Politicians.ToListAsync();
        Console.WriteLine($"Simulating {politicians.Count} politicians...");

        foreach (var politician in politicians)
        {
            try
            {
                var result = await SimulatePoliticianAsync(politician.Id);
                Console.WriteLine($"Done: {politician.Name} — return: {result.TotalReturn:P2}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error: {politician.Name} — {ex.Message}");
                Console.WriteLine(ex.StackTrace);
            }
        }

        Console.WriteLine("Simulation complete.");
    }

    private async Task StoreSnapshotsAsync(
        Guid politicianId,
        DateOnly startDate,
        DateOnly endDate,
        Dictionary<string, List<Price>> pricesByTicker,
        List<PoliticianTrade> trades,
        List<Price> spyPrices)
    {
        try
        {
            var existing = _db.SimulatorSnapshots
                .Where(s => s.PoliticianId == politicianId);
            _db.SimulatorSnapshots.RemoveRange(existing);

            var spyStartPrice = GetPriceOnOrAfter(spyPrices, startDate);
            if (spyStartPrice == 0)
            {
                Console.WriteLine($"  No SPY price found for {startDate}");
                return;
            }

            var current = startDate;
            int snapshotCount = 0;

            while (current <= endDate)
            {
                var spyPrice = GetPriceOnOrAfter(spyPrices, current);
                var spyValue = spyStartPrice > 0
                    ? 10000m * (spyPrice / spyStartPrice)
                    : 10000m;

                var activeTrades = trades
                    .Where(t => t.FiledDate.AddDays(1) <= current && t.Ticker != null)
                    .ToList();

                decimal portfolioValue = 10000m;
                if (activeTrades.Any())
                {
                    var totalSize = activeTrades.Sum(t => GetPositionSize(t));
                    foreach (var trade in activeTrades)
                    {
                        var tickerPrices = pricesByTicker.GetValueOrDefault(trade.Ticker!, new List<Price>());
                        var entryPrice = GetPriceOnOrAfter(tickerPrices, trade.FiledDate.AddDays(1));
                        var currentPrice = GetPriceOnOrAfter(tickerPrices, current);

                        if (entryPrice == 0 || currentPrice == 0 || totalSize == 0) continue;

                        var weight = GetPositionSize(trade) / totalSize;
                        var ret = trade.TradeType == "purchase"
                            ? (currentPrice - entryPrice) / entryPrice
                            : (entryPrice - currentPrice) / entryPrice;

                        portfolioValue += 10000m * weight * ret;
                    }
                }

                _db.SimulatorSnapshots.Add(new SimulatorSnapshot
                {
                    Id = Guid.NewGuid(),
                    PoliticianId = politicianId,
                    Date = current,
                    PortfolioValue = portfolioValue,
                    SpyValue = spyValue
                });

                snapshotCount++;
                current = current.AddMonths(1);
            }

            await _db.SaveChangesAsync();
            Console.WriteLine($"  Stored {snapshotCount} snapshots");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"  Snapshot error: {ex.Message}");
            Console.WriteLine(ex.StackTrace);
        }
    }

    private decimal GetPriceOnOrAfter(List<Price> prices, DateOnly date)
    {
        return prices
            .Where(p => p.Date >= date)
            .OrderBy(p => p.Date)
            .FirstOrDefault()?.Close ?? 0;
    }

    private decimal GetPositionSize(PoliticianTrade trade)
    {
        if (trade.AmountLow.HasValue && trade.AmountHigh.HasValue)
            return (trade.AmountLow.Value + trade.AmountHigh.Value) / 2m;
        if (trade.AmountLow.HasValue)
            return trade.AmountLow.Value;
        if (trade.AmountHigh.HasValue)
            return trade.AmountHigh.Value;
        return 10000m; // Default if no amount data
    }
}