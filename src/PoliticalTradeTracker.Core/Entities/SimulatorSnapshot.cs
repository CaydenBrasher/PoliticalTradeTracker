namespace PoliticalTradeTracker.Core.Entities;

public class SimulatorSnapshot
{
    public Guid Id { get; set; }
    public Guid PoliticianId { get; set; }
    public DateOnly Date { get; set; }
    public decimal PortfolioValue { get; set; }
    public decimal SpyValue { get; set; }
    public Politician Politician { get; set; } = default!;
}