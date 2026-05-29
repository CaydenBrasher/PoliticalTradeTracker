namespace PoliticalTradeTracker.Core.Entities;

public class PoliticianFiling
{
    public Guid Id { get; set; }
    public Guid PoliticianId { get; set; }
    public DateOnly FilingDate { get; set; }
    public DateOnly? PeriodOfReport { get; set; }
    public string? SourceUrl { get; set; }
    public DateTime CreatedAt { get; set; }
    public Politician Politician { get; set; } = default!;
    public ICollection<PoliticianTrade> Trades { get; set; } = new List<PoliticianTrade>();
}