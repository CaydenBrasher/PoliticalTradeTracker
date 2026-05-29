namespace PoliticalTradeTracker.Core.Entities;

public class Politician
{
    public Guid Id { get; set; }
    public string Name { get; set; } = default!;
    public string Chamber { get; set; } = default!;
    public string? Party { get; set; }
    public string? State { get; set; }
    public string? PhotoUrl { get; set; }
    public DateTime CreatedAt { get; set; }
    public ICollection<PoliticianTrade> Trades { get; set; } = new List<PoliticianTrade>();
    public ICollection<PoliticianFiling> Filings { get; set; } = new List<PoliticianFiling>();
}