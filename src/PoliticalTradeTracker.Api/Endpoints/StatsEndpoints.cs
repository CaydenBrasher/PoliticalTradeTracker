using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class StatsEndpoints
{
    public static void MapStatsEndpoints(this WebApplication app)
    {
        // ── Politician Stats ──────────────────────────────────────

        app.MapGet("/api/stats/politicians/most-traded-tickers", async (
            AppDbContext db,
            int top = 20) =>
        {
            var tickers = await db.PoliticianTrades
                .Where(t => t.Ticker != null)
                .GroupBy(t => t.Ticker!)
                .Select(g => new
                {
                    Ticker = g.Key,
                    TradeCount = g.Count(),
                    BuyCount = g.Count(t => t.TradeType == "purchase"),
                    SellCount = g.Count(t => t.TradeType == "sale"),
                    UniqueTraders = g.Select(t => t.PoliticianId).Distinct().Count()
                })
                .OrderByDescending(t => t.TradeCount)
                .Take(top)
                .ToListAsync();

            return Results.Ok(tickers);
        });

        app.MapGet("/api/stats/politicians/most-active", async (
            AppDbContext db,
            int top = 20) =>
        {
            var politicians = await (
                from p in db.Politicians
                orderby db.PoliticianTrades.Count(t => t.PoliticianId == p.Id) descending
                select new
                {
                    p.Id,
                    p.Name,
                    p.Party,
                    p.Chamber,
                    p.State,
                    TradeCount = db.PoliticianTrades.Count(t => t.PoliticianId == p.Id),
                    BuyCount = db.PoliticianTrades.Count(t => t.PoliticianId == p.Id && t.TradeType == "purchase"),
                    SellCount = db.PoliticianTrades.Count(t => t.PoliticianId == p.Id && t.TradeType == "sale")
                })
                .Take(top)
                .ToListAsync();

            return Results.Ok(politicians);
        });

        app.MapGet("/api/stats/politicians/party-breakdown", async (AppDbContext db) =>
        {
            var breakdown = await db.PoliticianTrades
                .Join(db.Politicians, t => t.PoliticianId, p => p.Id, (t, p) => new { t, p })
                .GroupBy(x => x.p.Party)
                .Select(g => new
                {
                    Party = g.Key,
                    TradeCount = g.Count(),
                    BuyCount = g.Count(x => x.t.TradeType == "purchase"),
                    SellCount = g.Count(x => x.t.TradeType == "sale"),
                    UniqueTraders = g.Select(x => x.p.Id).Distinct().Count()
                })
                .OrderByDescending(g => g.TradeCount)
                .ToListAsync();

            return Results.Ok(breakdown);
        });

        app.MapGet("/api/stats/politicians/chamber-breakdown", async (AppDbContext db) =>
        {
            var breakdown = await db.PoliticianTrades
                .Join(db.Politicians, t => t.PoliticianId, p => p.Id, (t, p) => new { t, p })
                .GroupBy(x => x.p.Chamber)
                .Select(g => new
                {
                    Chamber = g.Key,
                    TradeCount = g.Count(),
                    BuyCount = g.Count(x => x.t.TradeType == "purchase"),
                    SellCount = g.Count(x => x.t.TradeType == "sale"),
                    UniqueTraders = g.Select(x => x.p.Id).Distinct().Count()
                })
                .ToListAsync();

            return Results.Ok(breakdown);
        });

        app.MapGet("/api/stats/politicians/disclosure-lag", async (AppDbContext db) =>
        {
            var trades = await db.PoliticianTrades
                .Select(t => new
                {
                    LagDays = t.FiledDate.DayNumber - t.TransactionDate.DayNumber
                })
                .ToListAsync();

            if (!trades.Any())
                return Results.Ok(new { averageLagDays = 0, maxLagDays = 0, minLagDays = 0 });

            return Results.Ok(new
            {
                averageLagDays = trades.Average(t => t.LagDays),
                maxLagDays = trades.Max(t => t.LagDays),
                minLagDays = trades.Min(t => t.LagDays),
                over30Days = trades.Count(t => t.LagDays > 30),
                over45Days = trades.Count(t => t.LagDays > 45)
            });
        });

        app.MapGet("/api/stats/politicians/late-filers", async (
            AppDbContext db,
            int minLagDays = 45) =>
        {
            var lateTrades = await (
                from t in db.PoliticianTrades
                join p in db.Politicians on t.PoliticianId equals p.Id
                let lagDays = t.FiledDate.DayNumber - t.TransactionDate.DayNumber
                where lagDays > minLagDays
                orderby lagDays descending
                select new
                {
                    t.Id,
                    t.Ticker,
                    t.AssetName,
                    t.TradeType,
                    t.TransactionDate,
                    t.FiledDate,
                    LagDays = lagDays,
                    Politician = new
                    {
                        p.Id,
                        p.Name,
                        p.Party,
                        p.Chamber,
                        p.State
                    }
                })
                .ToListAsync();

            return Results.Ok(new
            {
                count = lateTrades.Count,
                trades = lateTrades
            });
        });

        app.MapGet("/api/stats/politicians/biggest-trades", async (
            AppDbContext db,
            int top = 20) =>
        {
            var trades = await (
                from t in db.PoliticianTrades
                join p in db.Politicians on t.PoliticianId equals p.Id
                where t.AmountHigh.HasValue
                orderby t.AmountHigh descending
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
                        p.Party,
                        p.Chamber,
                        p.State
                    }
                })
                .Take(top)
                .ToListAsync();

            return Results.Ok(trades);
        });

        // ── Corporate Insider Stats ───────────────────────────────

        app.MapGet("/api/stats/corporate/most-traded-tickers", async (
            AppDbContext db,
            int top = 20) =>
        {
            var tickers = await db.CorporateInsiderTrades
                .GroupBy(t => t.Ticker)
                .Select(g => new
                {
                    Ticker = g.Key,
                    TradeCount = g.Count(),
                    BuyCount = g.Count(t => t.TradeType == "purchase"),
                    SellCount = g.Count(t => t.TradeType == "sale"),
                    GrantCount = g.Count(t => t.TradeType == "grant"),
                    OptionExerciseCount = g.Count(t => t.TradeType == "option_exercise"),
                    UniqueInsiders = g.Select(t => t.InsiderId).Distinct().Count(),
                    TotalValue = g.Sum(t => t.TotalValue ?? 0)
                })
                .OrderByDescending(t => t.TradeCount)
                .Take(top)
                .ToListAsync();

            return Results.Ok(tickers);
        });

        app.MapGet("/api/stats/corporate/most-active-insiders", async (
            AppDbContext db,
            int top = 20) =>
        {
            var insiders = await (
                from i in db.CorporateInsiders
                orderby db.CorporateInsiderTrades.Count(t => t.InsiderId == i.Id) descending
                select new
                {
                    i.Id,
                    i.Name,
                    i.Company,
                    i.Title,
                    i.Ticker,
                    TradeCount = db.CorporateInsiderTrades.Count(t => t.InsiderId == i.Id),
                    BuyCount = db.CorporateInsiderTrades.Count(t => t.InsiderId == i.Id && t.TradeType == "purchase"),
                    SellCount = db.CorporateInsiderTrades.Count(t => t.InsiderId == i.Id && t.TradeType == "sale"),
                    TotalValue = db.CorporateInsiderTrades
                        .Where(t => t.InsiderId == i.Id)
                        .Sum(t => t.TotalValue ?? 0)
                })
                .Take(top)
                .ToListAsync();

            return Results.Ok(insiders);
        });

        app.MapGet("/api/stats/corporate/biggest-trades", async (
            AppDbContext db,
            int top = 20) =>
        {
            var trades = await (
                from t in db.CorporateInsiderTrades
                join i in db.CorporateInsiders on t.InsiderId equals i.Id
                where t.TotalValue.HasValue
                orderby t.TotalValue descending
                select new
                {
                    t.Id,
                    t.Ticker,
                    t.AssetName,
                    t.TradeType,
                    t.Shares,
                    t.PricePerShare,
                    t.TotalValue,
                    t.TransactionDate,
                    t.FiledDate,
                    Insider = new
                    {
                        i.Id,
                        i.Name,
                        i.Company,
                        i.Title
                    }
                })
                .Take(top)
                .ToListAsync();

            return Results.Ok(trades);
        });

        app.MapGet("/api/stats/corporate/trade-type-breakdown", async (AppDbContext db) =>
        {
            var breakdown = await db.CorporateInsiderTrades
                .GroupBy(t => t.TradeType)
                .Select(g => new
                {
                    TradeType = g.Key,
                    Count = g.Count(),
                    TotalValue = g.Sum(t => t.TotalValue ?? 0),
                    TotalShares = g.Sum(t => t.Shares ?? 0)
                })
                .OrderByDescending(g => g.Count)
                .ToListAsync();

            return Results.Ok(breakdown);
        });

        app.MapGet("/api/stats/corporate/disclosure-lag", async (AppDbContext db) =>
        {
            var trades = await db.CorporateInsiderTrades
                .Select(t => new
                {
                    LagDays = t.FiledDate.DayNumber - t.TransactionDate.DayNumber
                })
                .ToListAsync();

            if (!trades.Any())
                return Results.Ok(new { averageLagDays = 0, maxLagDays = 0, minLagDays = 0 });

            return Results.Ok(new
            {
                averageLagDays = trades.Average(t => t.LagDays),
                maxLagDays = trades.Max(t => t.LagDays),
                minLagDays = trades.Min(t => t.LagDays),
                over2Days = trades.Count(t => t.LagDays > 2)
            });
        });
        
        app.MapGet("/api/stats/corporate/late-filers", async (
            AppDbContext db,
            int minLagDays = 2) =>
        {
            var lateTrades = await (
                    from t in db.CorporateInsiderTrades
                    join i in db.CorporateInsiders on t.InsiderId equals i.Id
                    let lagDays = t.FiledDate.DayNumber - t.TransactionDate.DayNumber
                    where lagDays > minLagDays
                    orderby lagDays descending
                    select new
                    {
                        t.Id,
                        t.Ticker,
                        t.AssetName,
                        t.TradeType,
                        t.TransactionDate,
                        t.FiledDate,
                        LagDays = lagDays,
                        Insider = new
                        {
                            i.Id,
                            i.Name,
                            i.Company,
                            i.Title
                        }
                    })
                .ToListAsync();

            return Results.Ok(new
            {
                count = lateTrades.Count,
                trades = lateTrades
            });
        });

        app.MapGet("/api/stats/politicians/trade-type-breakdown", async (AppDbContext db) =>
        {
            var breakdown = await db.PoliticianTrades
                .GroupBy(t => t.TradeType)
                .Select(g => new
                {
                    TradeType = g.Key,
                    Count = g.Count()
                })
                .OrderByDescending(g => g.Count)
                .ToListAsync();

            return Results.Ok(breakdown);
        });
        
        app.MapGet("/api/stats/corporate/leaderboard", async (
            AppDbContext db,
            int top = 20) =>
        {
            var leaderboard = await (
                    from i in db.CorporateInsiders
                    let totalSold = db.CorporateInsiderTrades
                        .Where(t => t.InsiderId == i.Id && t.TradeType == "sale" && t.TotalValue != null)
                        .Sum(t => t.TotalValue ?? 0)
                    let totalBought = db.CorporateInsiderTrades
                        .Where(t => t.InsiderId == i.Id && t.TradeType == "purchase" && t.TotalValue != null)
                        .Sum(t => t.TotalValue ?? 0)
                    let tradeCount = db.CorporateInsiderTrades.Count(t => t.InsiderId == i.Id)
                    where tradeCount > 0
                    orderby totalSold descending
                    select new
                    {
                        i.Id,
                        i.Name,
                        i.Company,
                        i.Title,
                        i.Ticker,
                        TotalSold = totalSold,
                        TotalBought = totalBought,
                        TradeCount = tradeCount
                    })
                .Take(top)
                .ToListAsync();

            return Results.Ok(leaderboard);
        });
    }
}