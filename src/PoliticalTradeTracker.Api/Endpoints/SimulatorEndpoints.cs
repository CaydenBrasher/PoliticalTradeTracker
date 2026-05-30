using PoliticalTradeTracker.Core.Interfaces;
using PoliticalTradeTracker.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace PoliticalTradeTracker.Api.Endpoints;

public static class SimulatorEndpoints
{
    public static void MapSimulatorEndpoints(this WebApplication app)
    {
        app.MapGet("/api/simulator/politician/{id}", async (
            Guid id,
            ISimulatorService simulator) =>
        {
            try
            {
                var result = await simulator.SimulatePoliticianAsync(id);
                return Results.Ok(result);
            }
            catch (Exception ex)
            {
                return Results.Problem(ex.Message);
            }
        });

        app.MapGet("/api/simulator/leaderboard", async (
            AppDbContext db,
            int top = 20) =>
        {
            var snapshots = await db.SimulatorSnapshots
                .GroupBy(s => s.PoliticianId)
                .Select(g => new
                {
                    PoliticianId = g.Key,
                    LatestPortfolioValue = g.OrderByDescending(s => s.Date).First().PortfolioValue,
                    LatestSpyValue = g.OrderByDescending(s => s.Date).First().SpyValue
                })
                .OrderByDescending(s => s.LatestPortfolioValue)
                .Take(top)
                .ToListAsync();

            var politicianIds = snapshots.Select(s => s.PoliticianId).ToList();

            var politicians = await db.Politicians
                .Where(p => politicianIds.Contains(p.Id))
                .Select(p => new { p.Id, p.Name, p.Party, p.Chamber, p.State })
                .ToListAsync();

            var leaderboard = snapshots.Select(s =>
            {
                var politician = politicians.FirstOrDefault(p => p.Id == s.PoliticianId);
                var portfolioReturn = (s.LatestPortfolioValue - 10000m) / 10000m;
                var spyReturn = (s.LatestSpyValue - 10000m) / 10000m;
                return new
                {
                    Politician = politician,
                    PortfolioValue = s.LatestPortfolioValue,
                    SpyValue = s.LatestSpyValue,
                    PortfolioReturn = portfolioReturn,
                    SpyReturn = spyReturn,
                    Alpha = portfolioReturn - spyReturn
                };
            })
            .OrderByDescending(s => s.PortfolioReturn)
            .ToList();

            return Results.Ok(leaderboard);
        });

        app.MapPost("/api/simulator/run-all", async (
            ISimulatorService simulator,
            IServiceProvider services) =>
        {
            _ = Task.Run(async () =>
            {
                using var scope = services.CreateScope();
                var scopedSimulator = scope.ServiceProvider.GetRequiredService<ISimulatorService>();
                await scopedSimulator.SimulateAllPoliticiansAsync();
            });
            return Results.Ok("Simulation started in background");
        });

        app.MapGet("/api/simulator/politician/{id}/snapshots", async (
            AppDbContext db,
            Guid id) =>
        {
            var snapshots = await db.SimulatorSnapshots
                .Where(s => s.PoliticianId == id)
                .OrderBy(s => s.Date)
                .Select(s => new
                {
                    s.Date,
                    s.PortfolioValue,
                    s.SpyValue
                })
                .ToListAsync();

            return Results.Ok(snapshots);
        });
    }
}