using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class CorporateInsiderFilingEndpoints
{
    public static void MapCorporateInsiderFilingEndpoints(this WebApplication app)
    {
        app.MapGet("/api/corporate-insider-filings", async (
            AppDbContext db,
            Guid? insiderId,
            int page = 1,
            int pageSize = 50) =>
        {
            var query = db.CorporateInsiderFilings.AsQueryable();

            if (insiderId.HasValue)
                query = query.Where(f => f.InsiderId == insiderId.Value);

            var total = await query.CountAsync();

            var filings = await (
                from f in query
                join i in db.CorporateInsiders on f.InsiderId equals i.Id
                orderby f.FilingDate descending
                select new
                {
                    f.Id,
                    f.FilingDate,
                    f.PeriodOfReport,
                    f.AccessionNumber,
                    f.SourceUrl,
                    f.CreatedAt,
                    Insider = new
                    {
                        i.Id,
                        i.Name,
                        i.Company,
                        i.Title
                    }
                })
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return Results.Ok(new { total, page, pageSize, filings });
        });

        app.MapGet("/api/corporate-insider-filings/{id}", async (AppDbContext db, Guid id) =>
        {
            var filing = await (
                from f in db.CorporateInsiderFilings
                join i in db.CorporateInsiders on f.InsiderId equals i.Id
                where f.Id == id
                select new
                {
                    f.Id,
                    f.FilingDate,
                    f.PeriodOfReport,
                    f.AccessionNumber,
                    f.SourceUrl,
                    f.CreatedAt,
                    Insider = new
                    {
                        i.Id,
                        i.Name,
                        i.Company,
                        i.Title
                    },
                    Trades = db.CorporateInsiderTrades
                        .Where(t => t.FilingId == f.Id)
                        .Select(t => new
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
                        .ToList()
                })
                .FirstOrDefaultAsync();

            return filing is null ? Results.NotFound() : Results.Ok(filing);
        });
    }
}