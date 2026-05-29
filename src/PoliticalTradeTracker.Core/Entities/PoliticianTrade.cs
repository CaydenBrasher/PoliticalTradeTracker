namespace PoliticalTradeTracker.Core.Entities;

public class PoliticianTrade
{
    public Guid Id { get; set; }
    public Guid FilingId { get; set; }
    public Guid PoliticianId { get; set; }
    public string? Ticker { get; set; }
    public string AssetName { get; set; } = default!;
    public string TradeType { get; set; } = default!;
    public int? AmountLow { get; set; }
    public int? AmountHigh { get; set; }
    public DateOnly TransactionDate { get; set; }
    public DateOnly FiledDate { get; set; }
    public DateTime CreatedAt { get; set; }
    public Politician Politician { get; set; } = default!;
    public PoliticianFiling Filing { get; set; } = default!;
}