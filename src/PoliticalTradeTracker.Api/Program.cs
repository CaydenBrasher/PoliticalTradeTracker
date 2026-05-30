using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Api.Endpoints;
using PoliticalTradeTracker.Infrastructure;
using PoliticalTradeTracker.Simulator;
using PoliticalTradeTracker.Core.Interfaces;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<ISimulatorService, SimulatorService>();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

builder.Services.AddRateLimiter(options =>
{
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 100,
                Window = TimeSpan.FromMinutes(1),
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0
            }));

    options.RejectionStatusCode = 429;
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();
app.UseRateLimiter();

app.MapGet("/health", async (AppDbContext db) =>
{
    await db.Database.CanConnectAsync();
    return Results.Ok("Database connection successful");
});

app.MapPoliticianEndpoints();
app.MapPoliticianTradeEndpoints();
app.MapPoliticianFilingEndpoints();
app.MapCorporateInsiderEndpoints();
app.MapCorporateInsiderTradeEndpoints();
app.MapCorporateInsiderFilingEndpoints();
app.MapDebugEndpoints();
app.MapSimulatorEndpoints();
app.MapStatsEndpoints();
app.MapAllTradesEndpoints();
app.MapTickerEndpoints();

app.Run();