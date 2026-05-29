namespace PoliticalTradeTracker.Core.Entities;

public class CorporateInsiderTrade
{
    public Guid Id { get; set; }
    public Guid InsiderId { get; set; }
    public Guid? FilingId { get; set; }
    public string Ticker { get; set; } = default!;
    public string AssetName { get; set; } = default!;
    public string TradeType { get; set; } = default!;
    public int? Shares { get; set; }
    public decimal? PricePerShare { get; set; }
    public decimal? TotalValue { get; set; }
    public DateOnly TransactionDate { get; set; }
    public DateOnly FiledDate { get; set; }
    public DateTime CreatedAt { get; set; }
    public CorporateInsider Insider { get; set; } = default!;
    public CorporateInsiderFiling? Filing { get; set; }
}