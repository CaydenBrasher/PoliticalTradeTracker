using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class TickerEndpoints
{
    public static void MapTickerEndpoints(this WebApplication app)
    {
        app.MapGet("/api/ticker/{symbol}", async (AppDbContext db, string symbol) =>
        {
            var sym = symbol.ToUpper();

            var politicianTrades = await (
                from t in db.PoliticianTrades
                join p in db.Politicians on t.PoliticianId equals p.Id
                where t.Ticker == sym
                orderby t.FiledDate descending
                select new
                {
                    t.Id,
                    t.TradeType,
                    t.AmountLow,
                    t.AmountHigh,
                    t.TransactionDate,
                    t.FiledDate,
                    TraderType = "politician",
                    Trader = new
                    {
                        p.Id,
                        p.Name,
                        p.Chamber,
                        p.Party,
                        p.State
                    }
                })
                .ToListAsync();

            var corporateTrades = await (
                from t in db.CorporateInsiderTrades
                join i in db.CorporateInsiders on t.InsiderId equals i.Id
                where t.Ticker == sym
                orderby t.FiledDate descending
                select new
                {
                    t.Id,
                    t.TradeType,
                    AmountLow = (int?)null,
                    AmountHigh = (int?)null,
                    t.TransactionDate,
                    t.FiledDate,
                    TraderType = "corporate",
                    Trader = new
                    {
                        i.Id,
                        i.Name,
                        Chamber = (string?)null,
                        Party = (string?)null,
                        State = (string?)null
                    }
                })
                .ToListAsync();

            var politicianStats = new
            {
                totalTrades = politicianTrades.Count,
                buys = politicianTrades.Count(t => t.TradeType == "purchase"),
                sells = politicianTrades.Count(t => t.TradeType == "sale"),
                uniqueTraders = politicianTrades.Select(t => t.Trader.Id).Distinct().Count()
            };

            var corporateStats = new
            {
                totalTrades = corporateTrades.Count,
                buys = corporateTrades.Count(t => t.TradeType == "purchase"),
                sells = corporateTrades.Count(t => t.TradeType == "sale"),
                uniqueTraders = corporateTrades.Select(t => t.Trader.Id).Distinct().Count()
            };

            return Results.Ok(new
            {
                ticker = sym,
                politicianStats,
                corporateStats,
                politicianTrades,
                corporateTrades
            });
        });

        app.MapGet("/api/ticker/{symbol}/summary", async (AppDbContext db, string symbol) =>
        {
            var sym = symbol.ToUpper();

            var politicianBuys = await db.PoliticianTrades
                .CountAsync(t => t.Ticker == sym && t.TradeType == "purchase");
            var politicianSells = await db.PoliticianTrades
                .CountAsync(t => t.Ticker == sym && t.TradeType == "sale");
            var corporateBuys = await db.CorporateInsiderTrades
                .CountAsync(t => t.Ticker == sym && t.TradeType == "purchase");
            var corporateSells = await db.CorporateInsiderTrades
                .CountAsync(t => t.Ticker == sym && t.TradeType == "sale");
            var corporateTotalValue = await db.CorporateInsiderTrades
                .Where(t => t.Ticker == sym)
                .SumAsync(t => t.TotalValue ?? 0);

            var recentPoliticianTrade = await (
                from t in db.PoliticianTrades
                join p in db.Politicians on t.PoliticianId equals p.Id
                where t.Ticker == sym
                orderby t.FiledDate descending
                select new { p.Name, t.TradeType, t.FiledDate })
                .FirstOrDefaultAsync();

            var recentCorporateTrade = await (
                from t in db.CorporateInsiderTrades
                join i in db.CorporateInsiders on t.InsiderId equals i.Id
                where t.Ticker == sym
                orderby t.FiledDate descending
                select new { i.Name, i.Title, t.TradeType, t.FiledDate })
                .FirstOrDefaultAsync();

            return Results.Ok(new
            {
                ticker = sym,
                politicians = new
                {
                    buys = politicianBuys,
                    sells = politicianSells,
                    total = politicianBuys + politicianSells,
                    mostRecent = recentPoliticianTrade
                },
                corporateInsiders = new
                {
                    buys = corporateBuys,
                    sells = corporateSells,
                    total = corporateBuys + corporateSells,
                    totalValue = corporateTotalValue,
                    mostRecent = recentCorporateTrade
                }
            });
        });
    }
}