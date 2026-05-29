using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class PoliticianFilingEndpoints
{
    public static void MapPoliticianFilingEndpoints(this WebApplication app)
    {
        app.MapGet("/api/politician-filings", async (
            AppDbContext db,
            Guid? politicianId,
            int page = 1,
            int pageSize = 50) =>
        {
            var query = db.PoliticianFilings.AsQueryable();

            if (politicianId.HasValue)
                query = query.Where(f => f.PoliticianId == politicianId.Value);

            var total = await query.CountAsync();

            var filings = await (
                from f in query
                join p in db.Politicians on f.PoliticianId equals p.Id
                orderby f.FilingDate descending
                select new
                {
                    f.Id,
                    f.FilingDate,
                    f.PeriodOfReport,
                    f.SourceUrl,
                    f.CreatedAt,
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

            return Results.Ok(new { total, page, pageSize, filings });
        });

        app.MapGet("/api/politician-filings/{id}", async (AppDbContext db, Guid id) =>
        {
            var filing = await (
                from f in db.PoliticianFilings
                join p in db.Politicians on f.PoliticianId equals p.Id
                where f.Id == id
                select new
                {
                    f.Id,
                    f.FilingDate,
                    f.PeriodOfReport,
                    f.SourceUrl,
                    f.CreatedAt,
                    Politician = new
                    {
                        p.Id,
                        p.Name,
                        p.Chamber,
                        p.Party,
                        p.State
                    },
                    Trades = db.PoliticianTrades
                        .Where(t => t.FilingId == f.Id)
                        .Select(t => new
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
                        .ToList()
                })
                .FirstOrDefaultAsync();

            return filing is null ? Results.NotFound() : Results.Ok(filing);
        });
    }
}