import os
import requests
import psycopg2
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
QUIVER_URL = "https://api.quiverquant.com/beta/live/congresstrading"

def get_connection():
    return psycopg2.connect(DATABASE_URL)

def fetch_trades():
    print("Fetching trades from Quiver Quant...")
    response = requests.get(QUIVER_URL, timeout=30)
    response.raise_for_status()
    trades = response.json()
    print(f"Fetched {len(trades)} trades")
    return trades

def parse_amount(amount_str: str):
    """Parse amount range string into low and high integers."""
    ranges = {
        "$1,001 - $15,000": (1001, 15000),
        "$15,001 - $50,000": (15001, 50000),
        "$50,001 - $100,000": (50001, 100000),
        "$100,001 - $250,000": (100001, 250000),
        "$250,001 - $500,000": (250001, 500000),
        "$500,001 - $1,000,000": (500001, 1000000),
        "$1,000,001 - $5,000,000": (1000001, 5000000),
        "$5,000,001 - $25,000,000": (5000001, 25000000),
        "$25,000,001 - $50,000,000": (25000001, 50000000),
    }
    return ranges.get(amount_str, (None, None))

def normalize_trade_type(transaction: str) -> str:
    t = transaction.lower()
    if "purchase" in t or "buy" in t:
        return "purchase"
    elif "sale" in t or "sell" in t:
        return "sale"
    return "exchange"

def normalize_chamber(house: str) -> str:
    h = house.lower()
    if "senate" in h:
        return "senate"
    return "house"

def upsert_politician(conn, name: str, chamber: str, party: str, bio_guide_id: str) -> str:
    with conn.cursor() as cur:
        cur.execute("""
            INSERT INTO politicians (name, chamber, party)
            VALUES (%s, %s, %s)
            ON CONFLICT DO NOTHING
            RETURNING id
        """, (name, chamber, party))
        result = cur.fetchone()
        if result:
            return result[0]
        cur.execute(
            "SELECT id FROM politicians WHERE name = %s AND chamber = %s",
            (name, chamber)
        )
        return cur.fetchone()[0]

def insert_trades(trades: list):
    conn = get_connection()
    inserted = 0
    skipped = 0

    try:
        for trade in trades:
            try:
                name = trade.get("Representative", "").strip()
                chamber = normalize_chamber(trade.get("House", "house"))
                party = trade.get("Party", "")
                ticker = trade.get("Ticker", "").strip() or None
                transaction = trade.get("Transaction", "")
                amount_range = trade.get("Range", "")
                transaction_date = trade.get("TransactionDate")
                report_date = trade.get("ReportDate")
                bio_guide_id = trade.get("BioGuideID", "")

                if not name or not transaction_date or not report_date:
                    skipped += 1
                    continue

                amount_low, amount_high = parse_amount(amount_range)
                trade_type = normalize_trade_type(transaction)

                politician_id = upsert_politician(conn, name, chamber, party, bio_guide_id)

                with conn.cursor() as cur:
                    cur.execute("""
                        INSERT INTO filings (politician_id, filing_date, period_of_report)
                        VALUES (%s, %s, %s)
                        RETURNING id
                    """, (politician_id, report_date, transaction_date))
                    filing_id = cur.fetchone()[0]

                    cur.execute("""
                        INSERT INTO trades (
                            filing_id, politician_id, ticker, asset_name,
                            trade_type, amount_low, amount_high,
                            transaction_date, filed_date
                        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """, (
                        filing_id, politician_id, ticker,
                        ticker or "Unknown Asset",
                        trade_type, amount_low, amount_high,
                        transaction_date, report_date
                    ))

                conn.commit()
                inserted += 1

            except Exception as e:
                conn.rollback()
                print(f"Error on trade {trade.get('Representative')}: {e}")
                skipped += 1

    finally:
        conn.close()

    print(f"Done — inserted: {inserted}, skipped: {skipped}")

if __name__ == "__main__":
    trades = fetch_trades()
    insert_trades(trades)