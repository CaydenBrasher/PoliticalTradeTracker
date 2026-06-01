"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, FileText } from "lucide-react";
import { insiderProfileQuery } from "@/lib/queries";
import { formatCurrency, formatDate, formatNumber, tradeTypeLabel } from "@/lib/api";
import { Panel, Spinner, ErrorState, TradeTypeBadge, TickerChip, StatCard, SectionHeading } from "@/components/ui-bits";

export default function InsiderDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useQuery(insiderProfileQuery(id));

  if (isLoading) return <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6"><Spinner /></div>;
  if (!data) return <ErrorState message="Insider not found." />;

  const ins = data.insider;
  const trades = data.trades ?? [];
  const totalSold = trades.filter((t) => t.tradeType.toLowerCase() === "sale").reduce((s, t) => s + (t.totalValue ?? 0), 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/insiders" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All insiders
      </Link>

      <div className="mt-5">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{ins.name}</h1>
        <p className="mt-1 text-muted-foreground">{[ins.title, ins.company].filter(Boolean).join(" · ") || ins.company || "—"}</p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Disclosed Trades" value={trades.length} accent="primary" />
        <StatCard label="Primary Ticker" value={ins.ticker} />
        <StatCard label="Total Value Sold" value={formatCurrency(totalSold)} accent="sell" />
      </div>

      <section className="mt-10">
        <SectionHeading title="Form 4 trade history" />
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Ticker</th><th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 text-right font-medium">Shares</th><th className="px-4 py-3 text-right font-medium">Price</th>
                  <th className="px-4 py-3 text-right font-medium">Value</th><th className="px-4 py-3 font-medium">Transaction</th>
                  <th className="px-4 py-3 font-medium">Filed</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((t) => (
                  <tr key={t.id} className="border-b border-border/40 hover:bg-accent/40">
                    <td className="px-4 py-3"><TickerChip symbol={t.ticker} /></td>
                    <td className="px-4 py-3"><TradeTypeBadge tradeType={t.tradeType} /></td>
                    <td className="tabular px-4 py-3 text-right">{formatNumber(t.shares)}</td>
                    <td className="tabular px-4 py-3 text-right text-muted-foreground">{t.pricePerShare ? formatCurrency(t.pricePerShare, false) : "—"}</td>
                    <td className="tabular px-4 py-3 text-right font-medium">{formatCurrency(t.totalValue)}</td>
                    <td className="tabular px-4 py-3 text-muted-foreground">{formatDate(t.transactionDate)}</td>
                    <td className="tabular px-4 py-3 text-muted-foreground">{formatDate(t.filedDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {trades.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No trades on record.</p>}
          </div>
        </Panel>
      </section>

      <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
        <FileText className="h-3.5 w-3.5" /> Trade types include {["sale", "purchase", "grant", "option_exercise"].map(tradeTypeLabel).join(", ")} and more.
      </p>
    </div>
  );
}
