# Disclosed

> Public financial disclosure data for everyone. No paywalls. No gatekeeping.

Disclosed tracks stock trades made by US politicians (via STOCK Act disclosures) and corporate executives (via SEC Form 4 filings) — all in one place, completely free.

## What it does

- **Congressional trades** — every STOCK Act disclosure filed by members of the House and Senate
- **Executive trades** — SEC Form 4 filings from S&P 500 corporate insiders (CEOs, CFOs, EVPs, directors)
- **Mirror simulator** — simulates what would happen if you copied a politician's trades, compared against SPY
- **Leaderboard** — ranks politicians by simulated portfolio return vs SPY
- **Ticker search** — look up any stock and see every politician and executive who traded it
- **Stats** — disclosure lag analysis, party breakdowns, most active traders, late filers

## Why

CEOs have 2 business days to disclose trades to the SEC.  
Members of Congress have 45 days.  

This data is public record. Most people don't know it exists. Disclosed makes it impossible to miss.

## Stack

| Layer | Technology |
|---|---|
| Backend API | C# / .NET 10 — Minimal API |
| Domain | Clean architecture — Core, Infrastructure, Simulator |
| Database | PostgreSQL via Supabase |
| ORM | Entity Framework Core + Npgsql |
| Congressional scraper | Python — Quiver Quant API |
| Form 4 scraper | Python — SEC EDGAR API |
| Price data | Python — yfinance |
| Hosting | Railway (API) + Vercel (frontend) |
| Frontend | Next.js + Tailwind (coming soon) |

## Data Sources

- **Congressional trades** — [Quiver Quant Congress Trading API](https://www.quiverquant.com) (sourced from STOCK Act disclosures)
- **Corporate insider trades** — [SEC EDGAR Form 4 filings](https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&type=4)
- **Price history** — Yahoo Finance via yfinance
- **SPY benchmark** — Yahoo Finance

## Project Structure

```
disclosed/
├── src/
│   ├── PoliticalTradeTracker.Api/          # Minimal API — endpoints, routing
│   ├── PoliticalTradeTracker.Core/         # Domain models, interfaces
│   ├── PoliticalTradeTracker.Infrastructure/  # EF Core DbContext, Supabase
│   └── PoliticalTradeTracker.Simulator/    # Mirror portfolio logic
├── scraper/
│   ├── house/                              # Congressional trade scraper
│   ├── corporate/                          # SEC Form 4 scraper
│   └── prices/                             # yfinance price scraper
├── Dockerfile
└── README.md
```

## API

Live at: `https://politicaltradetracker-production.up.railway.app`

### Key endpoints

```
GET /api/all-trades                              # Unified feed — politicians + executives
GET /api/politicians                             # All politicians with trade counts
GET /api/politician-trades                       # Politician trades with filters
GET /api/corporate-insiders                      # All corporate insiders
GET /api/corporate-insider-trades                # Corporate trades with filters
GET /api/ticker/{symbol}                         # Everyone who traded a stock
GET /api/ticker/{symbol}/summary                 # Quick summary for a ticker
GET /api/simulator/leaderboard                   # Politicians ranked by return vs SPY
GET /api/simulator/politician/{id}/snapshots     # Portfolio vs SPY over time
GET /api/stats/politicians/most-traded-tickers   # Most traded stocks by Congress
GET /api/stats/politicians/disclosure-lag        # How late are they filing?
GET /api/stats/politicians/late-filers           # Who filed over the 45 day limit?
GET /api/stats/corporate/leaderboard             # Executives ranked by sell volume
GET /api/stats/corporate/late-filers             # Who filed over the 2 day limit?
```

Full API documentation available at `/swagger` in development.

## Running locally

### Prerequisites
- .NET 10 SDK
- Python 3.9+
- Supabase account

### Backend

```bash
git clone https://github.com/CaydenBrasher/PoliticalTradeTracker
cd PoliticalTradeTracker

# Add your connection string
# src/PoliticalTradeTracker.Api/appsettings.Development.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=...;Database=postgres;Username=postgres;Password=..."
  }
}

dotnet run --project src/PoliticalTradeTracker.Api
```

### Scrapers

```bash
cd scraper
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Add DATABASE_URL to scraper/.env
echo "DATABASE_URL=postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres" > .env

# Run scrapers
python house/congress_scraper.py      # Congressional trades
python corporate/form4_scraper.py     # Corporate insider trades
python prices/price_scraper.py        # Price history
```

## Disclosure

All data is sourced from public government filings. This tool is for informational purposes only and does not constitute financial advice. Past trading patterns of politicians or executives are not indicative of future performance.

## License

MIT
