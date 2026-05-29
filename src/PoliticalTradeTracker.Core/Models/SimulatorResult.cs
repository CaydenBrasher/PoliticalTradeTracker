using PoliticalTradeTracker.Core.Entities;

namespace PoliticalTradeTracker.Core.Models;

public class SimulatorResult
{
    public Guid PoliticianId { get; set; }
    public string PoliticianName { get; set; } = default!;
    public decimal TotalReturn { get; set; }
    public decimal SpyReturn { get; set; }
    public decimal Alpha { get; set; }
    public List<SimulatorPosition> Positions { get; set; } = new();
    public List<SimulatorSnapshot> Snapshots { get; set; } = new();
}

public class SimulatorPosition
{
    public string Ticker { get; set; } = default!;
    public string TradeType { get; set; } = default!;
    public DateOnly EntryDate { get; set; }
    public decimal EntryPrice { get; set; }
    public decimal CurrentPrice { get; set; }
    public decimal PositionSize { get; set; }
    public decimal Return { get; set; }
}