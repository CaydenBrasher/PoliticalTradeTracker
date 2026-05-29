using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class DebugEndpoints
{
    public static void MapDebugEndpoints(this WebApplication app)
    {
        app.MapGet("/debug", async (AppDbContext db) =>
        {
            var count = await db.Politicians.CountAsync();
            var raw = await db.Database.SqlQueryRaw<string>(
                "SELECT name FROM politicians LIMIT 3"
            ).ToListAsync();
            return Results.Ok(new { count, sample = raw });
        });

        app.MapGet("/debug/trades", async (AppDbContext db) =>
        {
            var trades = await db.Trades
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
    }
}