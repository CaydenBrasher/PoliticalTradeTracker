"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { tickerSummaryQuery } from "@/lib/queries";
import { formatCurrency, formatDate } from "@/lib/api";
import { Panel, Spinner, StatCard, SectionHeading } from "@/components/ui-bits";

export default function TickerPage() {
  const { symbol } = useParams<{ symbol: string }>();
  const { data, isLoading } = useQuery(tickerSummaryQuery(symbol));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/trades" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All trades
      </Link>

      <h1 className="tabular mt-5 text-4xl font-bold tracking-tight">{symbol}</h1>
      <p className="mt-2 text-muted-foreground">Combined trading activity for this ticker.</p>

      {isLoading ? <Spinner /> : data ? (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Congress Trades" value={data.politicians.total} sub={`${data.politicians.buys} buy · ${data.politicians.sells} sell`} accent="primary" />
            <StatCard label="Insider Trades" value={data.corporateInsiders.total} sub={`${data.corporateInsiders.buys} buy · ${data.corporateInsiders.sells} sell`} />
            <StatCard label="Insider Value" value={formatCurrency(data.corporateInsiders.totalValue)} accent="sell" />
            <StatCard label="Total Trades" value={data.politicians.total + data.corporateInsiders.total} />
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <section>
              <SectionHeading title="Congress" />
              <Panel className="p-5">
                <RecentRow label="Buys" value={`${data.politicians.buys}`} accent="buy" />
                <RecentRow label="Sells" value={`${data.politicians.sells}`} accent="sell" />
                {data.politicians.mostRecent && (
                  <p className="mt-4 border-t border-border/60 pt-4 text-sm text-muted-foreground">
                    Most recent: <span className="text-foreground">{data.politicians.mostRecent.name}</span> ({data.politicians.mostRecent.tradeType}) · {formatDate(data.politicians.mostRecent.filedDate)}
                  </p>
                )}
              </Panel>
            </section>
            <section>
              <SectionHeading title="Corporate insiders" />
              <Panel className="p-5">
                <RecentRow label="Buys" value={`${data.corporateInsiders.buys}`} accent="buy" />
                <RecentRow label="Sells" value={`${data.corporateInsiders.sells}`} accent="sell" />
                {data.corporateInsiders.mostRecent && (
                  <p className="mt-4 border-t border-border/60 pt-4 text-sm text-muted-foreground">
                    Most recent: <span className="text-foreground">{data.corporateInsiders.mostRecent.name}</span> ({data.corporateInsiders.mostRecent.tradeType}) · {formatDate(data.corporateInsiders.mostRecent.filedDate)}
                  </p>
                )}
              </Panel>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}

function RecentRow({ label, value, accent }: { label: string; value: string; accent: "buy" | "sell" }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`tabular text-lg font-bold ${accent === "buy" ? "text-buy" : "text-sell"}`}>{value}</span>
    </div>
  );
}
