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
            int page = 1,
            int pageSize = 50) =>
        {
            var tradesQuery = db.PoliticianTrades.AsQueryable();
            var politiciansQuery = db.Politicians.AsQueryable();

            if (!string.IsNullOrEmpty(ticker))
                tradesQuery = tradesQuery.Where(t => t.Ticker == ticker.ToUpper());

            if (!string.IsNullOrEmpty(politician))
                politiciansQuery = politiciansQuery.Where(p => p.Name.Contains(politician));

            var total = await tradesQuery.CountAsync();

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