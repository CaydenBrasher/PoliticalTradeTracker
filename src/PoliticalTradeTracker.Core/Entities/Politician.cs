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
    public ICollection<Trade> Trades { get; set; } = new List<Trade>();
    public ICollection<Filing> Filings { get; set; } = new List<Filing>();
}