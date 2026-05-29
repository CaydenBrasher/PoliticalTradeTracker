import os
import requests
import psycopg2
import time
from datetime import datetime, date
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

HEADERS = {"User-Agent": "PoliticalTradeTracker research@example.com"}

def get_connection():
    return psycopg2.connect(DATABASE_URL)

def fetch_insider_trades_for_company(cik: str, ticker: str, company: str):
    padded_cik = cik.zfill(10)
    url = f"https://data.sec.gov/submissions/CIK{padded_cik}.json"
    
    try:
        response = requests.get(url, headers=HEADERS, timeout=15)
        response.raise_for_status()
        data = response.json()
        
        filings = data.get("filings", {}).get("recent", {})
        forms = filings.get("form", [])
        accession_numbers = filings.get("accessionNumber", [])
        filing_dates = filings.get("filingDate", [])
        primary_docs = filings.get("primaryDocument", [])
        
        form4_filings = []
        for i, form in enumerate(forms):
            if form in ("4", "4/A"):
                form4_filings.append({
                    "accession_number": accession_numbers[i],
                    "filing_date": filing_dates[i],
                    "primary_document": primary_docs[i],
                    "company": data.get("name", company),
                    "cik": cik.zfill(10),
                    "ticker": ticker
                })
        
        return form4_filings[:20]
        
    except Exception as e:
        print(f"  Error fetching CIK {cik}: {e}")
        return []



        print(f"  Error parsing {accession_number}: {e}")
        return None


def upsert_corporate_insider(conn, name: str, company: str, ticker: str, title: str, cik: str) -> str:
    with conn.cursor() as cur:
        cur.execute("""
            INSERT INTO corporate_insiders (name, company, ticker, title, cik)
            VALUES (%s, %s, %s, %s, %s)
            ON CONFLICT DO NOTHING
            RETURNING id
        """, (name, company, ticker, title, cik))
        result = cur.fetchone()
        if result:
            return result[0]
        cur.execute(
            "SELECT id FROM corporate_insiders WHERE name = %s AND company = %s",
            (name, company)
        )
        row = cur.fetchone()
        return row[0] if row else None


def parse_form4_xml(accession_number: str, cik: str, primary_document: str):
    clean_accession = accession_number.replace("-", "")
    cik_int = int(cik)
    
    xml_filename = primary_document.split("/")[-1]
    url = f"https://www.sec.gov/Archives/edgar/data/{cik_int}/{clean_accession}/{xml_filename}"
    
    try:
        response = requests.get(url, headers=HEADERS, timeout=15)
        if response.status_code != 200:
            return None
            
        import xml.etree.ElementTree as ET
        root = ET.fromstring(response.text)
        
        reporter = root.find(".//reportingOwner")
        if reporter is None:
            return None
            
        name = ""
        name_el = reporter.find(".//rptOwnerName")
        if name_el is not None:
            name = name_el.text or ""
            
        title = ""
        title_el = reporter.find(".//officerTitle")
        if title_el is not None:
            title = title_el.text or ""

        issuer = root.find(".//issuer")
        issuer_ticker = ""
        if issuer is not None:
            ticker_el = issuer.find(".//issuerTradingSymbol")
            if ticker_el is not None:
                issuer_ticker = ticker_el.text or ""

        code_to_trade_type = {
            "P": "purchase",
            "S": "sale",
            "A": "grant",
            "M": "option_exercise",
            "F": "tax_withholding",
            "G": "gift",
            "V": "voluntary_report",
            "D": "disposition_to_issuer",
            "I": "discretionary",
            "K": "equity_swap",
            "L": "small_acquisition",
            "U": "tender_disposition",
            "W": "inheritance",
            "X": "out_of_money_exercise",
            "Z": "voting_trust_deposit",
            "J": "other"
        }

        transactions = []
        for trans in root.findall(".//nonDerivativeTransaction"):
            security = trans.findtext(".//securityTitle/value", "")
            date_str = trans.findtext(".//transactionDate/value", "")
            code = trans.findtext(".//transactionCode", "")
            shares_str = trans.findtext(".//transactionShares/value", "0")
            price_str = trans.findtext(".//transactionPricePerShare/value", "0")

            if not date_str:
                continue

            trade_type = code_to_trade_type.get(code, "other")

            try:
                shares = int(float(shares_str))
                price = float(price_str) if price_str else 0.0
                total = shares * price
                trans_date = datetime.strptime(date_str, "%Y-%m-%d").date()

                transactions.append({
                    "asset_name": security,
                    "trade_type": trade_type,
                    "shares": shares,
                    "price_per_share": price,
                    "total_value": total,
                    "transaction_date": trans_date
                })
            except Exception:
                continue

        return {
            "name": name.strip(),
            "title": title.strip(),
            "ticker": issuer_ticker.strip(),
            "transactions": transactions
        }

    except Exception as e:
        print(f"  Error parsing {accession_number}: {e}")
        return None


def insert_filing_and_trades(conn, insider_id: str, filing: dict, transactions: list, filed_date: str):
    with conn.cursor() as cur:
        cur.execute("""
            INSERT INTO corporate_insider_filings 
                (insider_id, filing_date, accession_number, source_url)
            VALUES (%s, %s, %s, %s)
            RETURNING id
        """, (
            insider_id,
            filed_date,
            filing["accession_number"],
            f"https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK={filing['cik']}&type=4"
        ))
        filing_id = cur.fetchone()[0]

        for trans in transactions:
            cur.execute("""
                INSERT INTO corporate_insider_trades (
                    insider_id, filing_id, ticker, asset_name,
                    trade_type, shares, price_per_share, total_value,
                    transaction_date, filed_date
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                insider_id,
                filing_id,
                filing["ticker"],
                trans["asset_name"],
                trans["trade_type"],
                trans["shares"],
                trans["price_per_share"],
                trans["total_value"],
                trans["transaction_date"],
                filed_date
            ))


def scrape_sp500_insiders():
    sp500_sample = [
        ("320193", "AAPL", "Apple Inc"),
        ("789019", "MSFT", "Microsoft Corporation"),
        ("1652044", "GOOGL", "Alphabet Inc"),
        ("1018724", "AMZN", "Amazon.com Inc"),
        ("1326801", "META", "Meta Platforms Inc"),
        ("1067983", "BRK-B", "Berkshire Hathaway Inc"),
        ("1045810", "NVDA", "NVIDIA Corporation"),
        ("200406", "JNJ", "Johnson & Johnson"),
        ("78003", "PFE", "Pfizer Inc"),
        ("732834", "JPM", "JPMorgan Chase & Co"),
        ("70858", "BAC", "Bank of America Corp"),
        ("831001", "V", "Visa Inc"),
        ("1403161", "MA", "Mastercard Inc"),
        ("1551152", "TSLA", "Tesla Inc"),
        ("40987", "GE", "General Electric Co"),
        ("101830", "XOM", "Exxon Mobil Corp"),
        ("51143", "CVX", "Chevron Corp"),
        ("21344", "KO", "Coca-Cola Co"),
        ("80424", "PG", "Procter & Gamble Co"),
        ("66740", "WMT", "Walmart Inc"),
    ]

    conn = get_connection()
    total_inserted = 0
    total_skipped = 0

    try:
        for cik, ticker, company in sp500_sample:
            print(f"\nProcessing {company} ({ticker})...")
            filings = fetch_insider_trades_for_company(cik, ticker, company) or []
            print(f"  Found {len(filings)} Form 4 filings")

            for filing in filings:
                try:
                    parsed = parse_form4_xml(
                        filing["accession_number"],
                        cik,
                        filing["primary_document"]
                    )

                    if not parsed or not parsed["transactions"]:
                        total_skipped += 1
                        continue

                    insider_id = upsert_corporate_insider(
                        conn,
                        parsed["name"],
                        filing["company"],
                        parsed["ticker"] or ticker,
                        parsed["title"],
                        cik
                    )

                    if not insider_id:
                        total_skipped += 1
                        continue

                    insert_filing_and_trades(
                        conn,
                        insider_id,
                        filing,
                        parsed["transactions"],
                        filing["filing_date"]
                    )
                    conn.commit()
                    total_inserted += len(parsed["transactions"])
                    print(f"  Inserted {len(parsed['transactions'])} trades for {parsed['name']}")

                except Exception as e:
                    conn.rollback()
                    print(f"  Error on filing {filing['accession_number']}: {e}")
                    total_skipped += 1

                time.sleep(0.1)

    finally:
        conn.close()

    print(f"\nDone — inserted: {total_inserted} trades, skipped: {total_skipped}")


if __name__ == "__main__":
    scrape_sp500_insiders()