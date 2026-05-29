using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class CorporateInsiderEndpoints
{
    public static void MapCorporateInsiderEndpoints(this WebApplication app)
    {
        app.MapGet("/api/corporate-insiders", async (AppDbContext db) =>
        {
            var insiders = await (
                from i in db.CorporateInsiders
                orderby i.Name
                select new
                {
                    i.Id,
                    i.Name,
                    i.Company,
                    i.Ticker,
                    i.Title,
                    TradeCount = db.CorporateInsiderTrades.Count(t => t.InsiderId == i.Id)
                })
                .ToListAsync();

            return Results.Ok(insiders);
        });

        app.MapGet("/api/corporate-insiders/{id}", async (AppDbContext db, Guid id) =>
        {
            var insider = await db.CorporateInsiders
                .Where(i => i.Id == id)
                .Select(i => new
                {
                    i.Id,
                    i.Name,
                    i.Company,
                    i.Ticker,
                    i.Title,
                    i.Cik
                })
                .FirstOrDefaultAsync();

            if (insider is null)
                return Results.NotFound();

            var trades = await (
                from t in db.CorporateInsiderTrades
                where t.InsiderId == id
                orderby t.FiledDate descending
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
                    t.FiledDate
                })
                .ToListAsync();

            return Results.Ok(new { insider, trades });
        });
    }
}