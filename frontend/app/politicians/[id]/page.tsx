"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, TrendingUp } from "lucide-react";
import { politicianProfileQuery, simulatorQuery, snapshotsQuery } from "@/lib/queries";
import { formatAmountRange, formatCurrency, formatDate, formatPercent, partyLabel } from "@/lib/api";
import {
  Panel, Spinner, ErrorState, PartyBadge, TradeTypeBadge, TickerChip, StatCard, SectionHeading, ReturnValue,
} from "@/components/ui-bits";
import { PortfolioChart } from "@/components/portfolio-chart";

export default function PoliticianDetail() {
  const { id } = useParams<{ id: string }>();
  const profile = useQuery(politicianProfileQuery(id));
  const sim = useQuery(simulatorQuery(id));
  const snaps = useQuery(snapshotsQuery(id));

  if (profile.isLoading) return <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6"><Spinner /></div>;
  if (!profile.data) return <ErrorState message="Politician not found." />;

  const p = profile.data.politician;
  const trades = profile.data.trades ?? [];
  const snapshots = snaps.data?.length ? snaps.data : (sim.data?.snapshots ?? []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link href="/politicians" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All politicians
      </Link>

      <div className="mt-5 flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary font-display text-xl font-bold">
          {p.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
        </span>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{p.name}</h1>
            <PartyBadge party={p.party} />
          </div>
          <p className="mt-1 capitalize text-muted-foreground">{partyLabel(p.party)} · {p.chamber}{p.state ? ` · ${p.state}` : ""}</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Disclosed Trades" value={trades.length} accent="primary" />
        <StatCard label="Sim Return" value={sim.data ? formatPercent(sim.data.totalReturn) : "—"} accent={sim.data && sim.data.totalReturn >= 0 ? "buy" : "sell"} />
        <StatCard label="SPY Return" value={sim.data ? formatPercent(sim.data.spyReturn) : "—"} />
        <StatCard label="Alpha vs SPY" value={sim.data ? formatPercent(sim.data.alpha) : "—"} accent={sim.data && sim.data.alpha >= 0 ? "buy" : "sell"} />
      </div>

      <section className="mt-10">
        <SectionHeading title="Mirror portfolio vs SPY" subtitle="$10,000 entered the day after each disclosure" />
        <Panel className="p-5">
          {snaps.isLoading || sim.isLoading ? <Spinner /> : snapshots.length > 1 ? (
            <>
              <div className="mb-4 flex gap-5 text-sm">
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-primary" /> Portfolio</span>
                <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-party-d" /> SPY</span>
              </div>
              <PortfolioChart snapshots={snapshots} />
            </>
          ) : <p className="py-10 text-center text-sm text-muted-foreground">Not enough disclosure history to simulate a portfolio.</p>}
        </Panel>
      </section>

      {sim.data && sim.data.positions.length > 0 && (
        <section className="mt-10">
          <SectionHeading title="Simulated positions" />
          <Panel>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Ticker</th><th className="px-4 py-3 font-medium">Side</th>
                    <th className="px-4 py-3 text-right font-medium">Entry</th><th className="px-4 py-3 text-right font-medium">Current</th>
                    <th className="px-4 py-3 text-right font-medium">Return</th>
                  </tr>
                </thead>
                <tbody>
                  {sim.data.positions.map((pos, i) => (
                    <tr key={`${pos.ticker}-${i}`} className="border-b border-border/40">
                      <td className="px-4 py-3"><TickerChip symbol={pos.ticker} /></td>
                      <td className="px-4 py-3"><TradeTypeBadge tradeType={pos.tradeType} /></td>
                      <td className="tabular px-4 py-3 text-right text-muted-foreground">{formatCurrency(pos.entryPrice, false)}</td>
                      <td className="tabular px-4 py-3 text-right text-muted-foreground">{formatCurrency(pos.currentPrice, false)}</td>
                      <td className="px-4 py-3 text-right"><ReturnValue value={pos.return} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </section>
      )}

      <section className="mt-10">
        <SectionHeading title="Trade history" />
        <Panel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3 font-medium">Ticker</th><th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 text-right font-medium">Amount</th><th className="px-4 py-3 font-medium">Transaction</th>
                  <th className="px-4 py-3 font-medium">Filed</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((t) => (
                  <tr key={t.id} className="border-b border-border/40 hover:bg-accent/40">
                    <td className="px-4 py-3"><TickerChip symbol={t.ticker} /></td>
                    <td className="px-4 py-3"><TradeTypeBadge tradeType={t.tradeType} /></td>
                    <td className="tabular px-4 py-3 text-right">{formatAmountRange(t.amountLow, t.amountHigh)}</td>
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

      <div className="mt-8">
        <Link href="/simulator" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <TrendingUp className="h-4 w-4" /> Compare on the simulator leaderboard
        </Link>
      </div>
    </div>
  );
}
