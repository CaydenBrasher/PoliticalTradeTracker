import os
import psycopg2
import yfinance as yf
import time
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

def get_connection():
    return psycopg2.connect(DATABASE_URL)

def get_unique_tickers():
    """Get all unique tickers from both politician and corporate insider trades."""
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("""
                select distinct ticker from politician_trades 
                where ticker is not null and ticker != ''
                union
                select distinct ticker from corporate_insider_trades
                where ticker is not null and ticker != ''
                order by ticker
            """)
            tickers = [row[0] for row in cur.fetchall()]
            return tickers
    finally:
        conn.close()

def fetch_and_store_prices(ticker: str, period: str = "2y"):
    """Fetch historical prices for a ticker and store in DB."""
    conn = get_connection()
    try:
        data = yf.Ticker(ticker).history(period=period)
        
        if data.empty:
            print(f"  No data for {ticker}")
            return 0

        inserted = 0
        with conn.cursor() as cur:
            for date, row in data.iterrows():
                date_only = date.date()
                cur.execute("""
                    INSERT INTO prices (ticker, date, open, high, low, close, volume)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (ticker, date) DO NOTHING
                """, (
                    ticker,
                    date_only,
                    round(float(row["Open"]), 4),
                    round(float(row["High"]), 4),
                    round(float(row["Low"]), 4),
                    round(float(row["Close"]), 4),
                    int(row["Volume"])
                ))
                inserted += 1

        conn.commit()
        return inserted

    except Exception as e:
        conn.rollback()
        print(f"  Error fetching {ticker}: {e}")
        return 0
    finally:
        conn.close()

def get_already_loaded_tickers():
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT DISTINCT ticker FROM prices")
            return set(row[0] for row in cur.fetchall())
    finally:
        conn.close()

def run():
    print("Fetching unique tickers from database...")
    tickers = get_unique_tickers()
    print(f"Found {len(tickers)} unique tickers")

    if "SPY" not in tickers:
        tickers.append("SPY")

    already_loaded = get_already_loaded_tickers()
    print(f"Already loaded: {len(already_loaded)} tickers, skipping...")

    total_inserted = 0
    failed = []

    for i, ticker in enumerate(tickers):
        if ticker in already_loaded:
            print(f"[{i+1}/{len(tickers)}] Skipping {ticker}")
            continue

        print(f"[{i+1}/{len(tickers)}] Fetching {ticker}...")
        count = fetch_and_store_prices(ticker)
        if count > 0:
            print(f"  Inserted {count} rows")
            total_inserted += count
        else:
            failed.append(ticker)
        time.sleep(0.3)

    print(f"\nDone — {total_inserted} price rows inserted")
    if failed:
        print(f"Failed tickers: {failed}")

if __name__ == "__main__":
    run()