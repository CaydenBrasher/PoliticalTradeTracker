namespace PoliticalTradeTracker.Core.Entities;

public class Price
{
    public Guid Id { get; set; }
    public string Ticker { get; set; } = default!;
    public DateOnly Date { get; set; }
    public decimal? Open { get; set; }
    public decimal? High { get; set; }
    public decimal? Low { get; set; }
    public decimal? Close { get; set; }
    public long? Volume { get; set; }
}