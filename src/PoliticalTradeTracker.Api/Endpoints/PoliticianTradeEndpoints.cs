using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class PoliticianTradeEndpoints
{
    public static void MapPoliticianTradeEndpoints(this WebApplication app)
    {
        app.MapGet("/api/politician-trades", async (
            AppDbContext db,
            string? ticker,
            string? politician,
            string? tradeType,
            string? chamber,
            string? party,
            string? startDate,
            string? endDate,
            int? minAmount,
            int? maxAmount,
            int page = 1,
            int pageSize = 50) =>
        {
            var tradesQuery = db.PoliticianTrades.AsQueryable();
            var politiciansQuery = db.Politicians.AsQueryable();

            if (!string.IsNullOrEmpty(ticker))
                tradesQuery = tradesQuery.Where(t => t.Ticker == ticker.ToUpper());

            if (!string.IsNullOrEmpty(tradeType))
                tradesQuery = tradesQuery.Where(t => t.TradeType == tradeType.ToLower());

            if (!string.IsNullOrEmpty(startDate) && DateOnly.TryParse(startDate, out var start))
                tradesQuery = tradesQuery.Where(t => t.TransactionDate >= start);

            if (!string.IsNullOrEmpty(endDate) && DateOnly.TryParse(endDate, out var end))
                tradesQuery = tradesQuery.Where(t => t.TransactionDate <= end);

            if (minAmount.HasValue)
                tradesQuery = tradesQuery.Where(t => t.AmountLow >= minAmount);

            if (maxAmount.HasValue)
                tradesQuery = tradesQuery.Where(t => t.AmountHigh <= maxAmount);

            if (!string.IsNullOrEmpty(politician))
                politiciansQuery = politiciansQuery.Where(p => p.Name.Contains(politician));

            if (!string.IsNullOrEmpty(chamber))
                politiciansQuery = politiciansQuery.Where(p => p.Chamber == chamber.ToLower());

            if (!string.IsNullOrEmpty(party))
                politiciansQuery = politiciansQuery.Where(p => p.Party == party.ToUpper());

            var total = await (
                from t in tradesQuery
                join p in politiciansQuery on t.PoliticianId equals p.Id
                select t).CountAsync();

            var trades = await (
                    from t in tradesQuery
                    join p in politiciansQuery on t.PoliticianId equals p.Id
                    orderby t.FiledDate descending
                    select new
                    {
                        t.Id,
                        t.Ticker,
                        t.AssetName,
                        t.TradeType,
                        t.AmountLow,
                        t.AmountHigh,
                        t.TransactionDate,
                        t.FiledDate,
                        Politician = new
                        {
                            p.Id,
                            p.Name,
                            p.Chamber,
                            p.Party,
                            p.State
                        }
                    })
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return Results.Ok(new { total, page, pageSize, trades });
        });

        app.MapGet("/api/politician-trades/ticker/{symbol}", async (
            AppDbContext db,
            string symbol) =>
        {
            var trades = await (
                    from t in db.PoliticianTrades
                    join p in db.Politicians on t.PoliticianId equals p.Id
                    where t.Ticker == symbol.ToUpper()
                    orderby t.FiledDate descending
                    select new
                    {
                        t.Id,
                        t.TradeType,
                        t.AmountLow,
                        t.AmountHigh,
                        t.TransactionDate,
                        t.FiledDate,
                        Politician = new
                        {
                            p.Id,
                            p.Name,
                            p.Chamber,
                            p.Party,
                            p.State
                        }
                    })
                .ToListAsync();

            return Results.Ok(trades);
        });
    }
}