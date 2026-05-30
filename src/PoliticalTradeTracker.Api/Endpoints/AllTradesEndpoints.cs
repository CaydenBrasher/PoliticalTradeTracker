using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class AllTradesEndpoints
{
    public static void MapAllTradesEndpoints(this WebApplication app)
    {
        app.MapGet("/api/all-trades", async (
            AppDbContext db,
            string? ticker,
            string? traderType,
            int page = 1,
            int pageSize = 50) =>
        {
            var query = db.Database.SqlQueryRaw<AllTradeResult>(@"
                select
                    trader_type as TraderType,
                    trader_name as TraderName,
                    party as Party,
                    chamber as Chamber,
                    company as Company,
                    title as Title,
                    ticker as Ticker,
                    trade_type as TradeType,
                    amount_low as AmountLow,
                    amount_high as AmountHigh,
                    shares as Shares,
                    price_per_share as PricePerShare,
                    total_value as TotalValue,
                    transaction_date as TransactionDate,
                    filed_date as FiledDate
                from all_trades
                order by filed_date desc
            ");

            var results = await query.ToListAsync();

            if (!string.IsNullOrEmpty(ticker))
                results = results.Where(t => t.Ticker == ticker.ToUpper()).ToList();

            if (!string.IsNullOrEmpty(traderType))
                results = results.Where(t => t.TraderType == traderType).ToList();

            var total = results.Count;
            var paged = results
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            return Results.Ok(new { total, page, pageSize, trades = paged });
        });
    }
}

public class AllTradeResult
{
    public string TraderType { get; set; } = default!;
    public string TraderName { get; set; } = default!;
    public string? Party { get; set; }
    public string? Chamber { get; set; }
    public string? Company { get; set; }
    public string? Title { get; set; }
    public string? Ticker { get; set; }
    public string TradeType { get; set; } = default!;
    public int? AmountLow { get; set; }
    public int? AmountHigh { get; set; }
    public int? Shares { get; set; }
    public decimal? PricePerShare { get; set; }
    public decimal? TotalValue { get; set; }
    public DateOnly TransactionDate { get; set; }
    public DateOnly FiledDate { get; set; }
}