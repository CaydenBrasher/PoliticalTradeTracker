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

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Politician>(e =>
        {
            e.ToTable("politicians");
            e.Property(p => p.Id).HasColumnName("id");
            e.Property(p => p.Name).HasColumnName("name");
            e.Property(p => p.Chamber).HasColumnName("chamber");
            e.Property(p => p.Party).HasColumnName("party");
            e.Property(p => p.State).HasColumnName("state");
            e.Property(p => p.PhotoUrl).HasColumnName("photo_url");
            e.Property(p => p.CreatedAt).HasColumnName("created_at");
        });

        modelBuilder.Entity<Filing>(e =>
        {
            e.ToTable("filings");
            e.Property(p => p.Id).HasColumnName("id");
            e.Property(p => p.PoliticianId).HasColumnName("politician_id");
            e.Property(p => p.FilingDate).HasColumnName("filing_date");
            e.Property(p => p.PeriodOfReport).HasColumnName("period_of_report");
            e.Property(p => p.SourceUrl).HasColumnName("source_url");
            e.Property(p => p.CreatedAt).HasColumnName("created_at");
        });

        modelBuilder.Entity<Trade>(e =>
        {
            e.ToTable("trades");
            e.Property(p => p.Id).HasColumnName("id");
            e.Property(p => p.FilingId).HasColumnName("filing_id");
            e.Property(p => p.PoliticianId).HasColumnName("politician_id");
            e.Property(p => p.Ticker).HasColumnName("ticker");
            e.Property(p => p.AssetName).HasColumnName("asset_name");
            e.Property(p => p.TradeType).HasColumnName("trade_type");
            e.Property(p => p.AmountLow).HasColumnName("amount_low");
            e.Property(p => p.AmountHigh).HasColumnName("amount_high");
            e.Property(p => p.TransactionDate).HasColumnName("transaction_date");
            e.Property(p => p.FiledDate).HasColumnName("filed_date");
            e.Property(p => p.CreatedAt).HasColumnName("created_at");
        });

        modelBuilder.Entity<Price>(e =>
        {
            e.ToTable("prices");
            e.Property(p => p.Id).HasColumnName("id");
            e.Property(p => p.Ticker).HasColumnName("ticker");
            e.Property(p => p.Date).HasColumnName("date");
            e.Property(p => p.Open).HasColumnName("open");
            e.Property(p => p.High).HasColumnName("high");
            e.Property(p => p.Low).HasColumnName("low");
            e.Property(p => p.Close).HasColumnName("close");
            e.Property(p => p.Volume).HasColumnName("volume");
        });

        modelBuilder.Entity<SimulatorSnapshot>(e =>
        {
            e.ToTable("simulator_snapshots");
            e.Property(p => p.Id).HasColumnName("id");
            e.Property(p => p.PoliticianId).HasColumnName("politician_id");
            e.Property(p => p.Date).HasColumnName("date");
            e.Property(p => p.PortfolioValue).HasColumnName("portfolio_value");
            e.Property(p => p.SpyValue).HasColumnName("spy_value");
        });
    }
}