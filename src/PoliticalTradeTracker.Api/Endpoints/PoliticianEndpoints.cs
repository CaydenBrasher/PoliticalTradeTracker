using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class PoliticianEndpoints
{
    public static void MapPoliticianEndpoints(this WebApplication app)
    {
        app.MapGet("/api/politicians", async (AppDbContext db) =>
        {
            var politicians = await (
                    from p in db.Politicians
                    orderby p.Name
                    select new
                    {
                        p.Id,
                        p.Name,
                        p.Chamber,
                        p.Party,
                        p.State,
                        TradeCount = db.PoliticianTrades.Count(t => t.PoliticianId == p.Id)
                    })
                .ToListAsync();

            return Results.Ok(politicians);
        });

        app.MapGet("/api/politicians/{id}", async (AppDbContext db, Guid id) =>
        {
            var politician = await db.Politicians
                .Where(p => p.Id == id)
                .Select(p => new
                {
                    p.Id,
                    p.Name,
                    p.Chamber,
                    p.Party,
                    p.State
                })
                .FirstOrDefaultAsync();

            if (politician is null)
                return Results.NotFound();

            var trades = await (
                    from t in db.PoliticianTrades
                    where t.PoliticianId == id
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
                        t.FiledDate
                    })
                .ToListAsync();

            return Results.Ok(new { politician, trades });
        });
    }
}