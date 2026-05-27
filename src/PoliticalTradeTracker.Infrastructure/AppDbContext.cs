using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Core.Entities;

namespace PoliticalTradeTracker.Infrastructure;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Politician> Politicians => Set<Politician>();
    public DbSet<Filing> Filings => Set<Filing>();
    public DbSet<Trade> Trades => Set<Trade>();
    public DbSet<Price> Prices => Set<Price>();
    public DbSet<SimulatorSnapshot> SimulatorSnapshots => Set<SimulatorSnapshot>();
}