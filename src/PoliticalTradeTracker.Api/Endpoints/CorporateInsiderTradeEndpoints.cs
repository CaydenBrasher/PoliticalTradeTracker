using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class CorporateInsiderTradeEndpoints
{
    public static void MapCorporateInsiderTradeEndpoints(this WebApplication app)
    {
        app.MapGet("/api/corporate-insider-trades", async (
            AppDbContext db,
            string? ticker,
            string? insider,
            int page = 1,
            int pageSize = 50) =>
        {
            var tradesQuery = db.CorporateInsiderTrades.AsQueryable();
            var insidersQuery = db.CorporateInsiders.AsQueryable();

            if (!string.IsNullOrEmpty(ticker))
                tradesQuery = tradesQuery.Where(t => t.Ticker == ticker.ToUpper());

            if (!string.IsNullOrEmpty(insider))
                insidersQuery = insidersQuery.Where(i => i.Name.Contains(insider));

            var total = await tradesQuery.CountAsync();

            var trades = await (
                from t in tradesQuery
                join i in insidersQuery on t.InsiderId equals i.Id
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
                    t.FiledDate,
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

            return Results.Ok(new { total, page, pageSize, trades });
        });

        app.MapGet("/api/corporate-insider-trades/ticker/{symbol}", async (
            AppDbContext db,
            string symbol) =>
        {
            var trades = await (
                from t in db.CorporateInsiderTrades
                join i in db.CorporateInsiders on t.InsiderId equals i.Id
                where t.Ticker == symbol.ToUpper()
                orderby t.FiledDate descending
                select new
                {
                    t.Id,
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
                .ToListAsync();

            return Results.Ok(trades);
        });
    }
}