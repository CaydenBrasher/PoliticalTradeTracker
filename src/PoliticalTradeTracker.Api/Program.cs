using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Api.Endpoints;
using PoliticalTradeTracker.Infrastructure;
using PoliticalTradeTracker.Simulator;
using PoliticalTradeTracker.Core.Interfaces;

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

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors();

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

app.Run();