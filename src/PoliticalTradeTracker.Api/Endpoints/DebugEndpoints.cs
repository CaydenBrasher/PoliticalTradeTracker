using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class DebugEndpoints
{
    public static void MapDebugEndpoints(this WebApplication app)
    {
        app.MapGet("/debug", async (AppDbContext db) =>
        {
            var politicianCount = await db.Politicians.CountAsync();
            var politicianTradeCount = await db.PoliticianTrades.CountAsync();
            var politicianFilingCount = await db.PoliticianFilings.CountAsync();
            var corporateInsiderCount = await db.CorporateInsiders.CountAsync();
            var corporateInsiderFilingCount = await db.CorporateInsiderFilings.CountAsync();
            var corporateInsiderTradeCount = await db.CorporateInsiderTrades.CountAsync();

            return Results.Ok(new
            {
                politicians = politicianCount,
                politicianTrades = politicianTradeCount,
                politicianFilings = politicianFilingCount,
                corporateInsiders = corporateInsiderCount,
                corporateInsiderFilings = corporateInsiderFilingCount,
                corporateInsiderTrades = corporateInsiderTradeCount
            });
        });

        app.MapGet("/debug/politician-trades", async (AppDbContext db) =>
        {
            var trades = await db.PoliticianTrades
                .Take(5)
                .Select(t => new
                {
                    t.Id,
                    t.Ticker,
                    t.AssetName,
                    t.TradeType,
                    t.PoliticianId
                })
                .ToListAsync();
            return Results.Ok(trades);
        });

        app.MapGet("/debug/corporate-insider-trades", async (AppDbContext db) =>
        {
            var trades = await db.CorporateInsiderTrades
                .Take(5)
                .Select(t => new
                {
                    t.Id,
                    t.Ticker,
                    t.AssetName,
                    t.TradeType,
                    t.InsiderId
                })
                .ToListAsync();
            return Results.Ok(trades);
        });
        
        app.MapGet("/debug/raw", async (AppDbContext db) =>
        {
            var result = await db.Database
                .SqlQueryRaw<string>("SELECT name FROM politicians LIMIT 3")
                .ToListAsync();
            return Results.Ok(new { count = result.Count, names = result });
        });
        
        app.MapGet("/debug/connection", async (AppDbContext db) =>
        {
            var result = await db.Database
                .SqlQueryRaw<string>("SELECT current_database()")
                .ToListAsync();
            return Results.Ok(result);
        });
    }
}