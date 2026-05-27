using Microsoft.EntityFrameworkCore;
using PoliticalTradeTracker.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapGet("/health", async (AppDbContext db) =>
{
    await db.Database.CanConnectAsync();
    return Results.Ok("Database connection successful");
});

app.Run();