namespace PoliticalTradeTracker.Core.Entities;

public class CorporateInsiderFiling
{
    public Guid Id { get; set; }
    public Guid InsiderId { get; set; }
    public DateOnly FilingDate { get; set; }
    public DateOnly? PeriodOfReport { get; set; }
    public string? AccessionNumber { get; set; }
    public string? SourceUrl { get; set; }
    public DateTime CreatedAt { get; set; }
    public CorporateInsider Insider { get; set; } = default!;
    public ICollection<CorporateInsiderTrade> Trades { get; set; } = new List<CorporateInsiderTrade>();
}