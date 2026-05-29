using PoliticalTradeTracker.Core.Models;

namespace PoliticalTradeTracker.Core.Interfaces;

public interface ISimulatorService
{
    Task<SimulatorResult> SimulatePoliticianAsync(Guid politicianId);
    Task SimulateAllPoliticiansAsync();
}