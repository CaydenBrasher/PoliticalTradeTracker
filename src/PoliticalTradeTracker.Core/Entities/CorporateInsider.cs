namespace PoliticalTradeTracker.Core.Entities;

public class CorporateInsider
{
    public Guid Id { get; set; }
    public string Name { get; set; } = default!;
    public string Company { get; set; } = default!;
    public string? Ticker { get; set; }
    public string? Title { get; set; }
    public string? Cik { get; set; }
    public DateTime CreatedAt { get; set; }
    public ICollection<CorporateInsiderTrade> Trades { get; set; } = new List<CorporateInsiderTrade>();
    public ICollection<CorporateInsiderFiling> Filings { get; set; } = new List<CorporateInsiderFiling>();
}