"use client";
import { useQuery } from "@tanstack/react-query";
import {
  partyBreakdownQuery, chamberBreakdownQuery, disclosureLagQuery,
  mostTradedPoliticiansQuery, biggestPoliticianTradesQuery, mostTradedCorporateQuery,
} from "@/lib/queries";
import { formatCurrency, partyLabel } from "@/lib/api";
import { Panel, Spinner, StatCard, SectionHeading, TickerChip, PartyBadge } from "@/components/ui-bits";

export default function StatsPage() {
  const party = useQuery(partyBreakdownQuery());
  const chamber = useQuery(chamberBreakdownQuery());
  const lag = useQuery(disclosureLagQuery());
  const polTickers = useQuery(mostTradedPoliticiansQuery(10));
  const biggest = useQuery(biggestPoliticianTradesQuery(10));
  const corpTickers = useQuery(mostTradedCorporateQuery(10));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
      <p className="mt-2 text-muted-foreground">Patterns across congressional and insider disclosures.</p>

      <section className="mt-8">
        <SectionHeading title="Disclosure lag (Congress)" subtitle="Days between transaction and filing" />
        {lag.isLoading ? <Spinner /> : lag.data ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Average lag" value={`${Math.round(lag.data.averageLagDays)}d`} accent="primary" />
            <StatCard label="Max lag" value={`${lag.data.maxLagDays}d`} />
            <StatCard label="Over 30 days" value={lag.data.over30Days} />
            <StatCard label="Over legal 45d" value={lag.data.over45Days} accent="sell" />
          </div>
        ) : null}
      </section>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        <section>
          <SectionHeading title="By party" />
          <Panel className="p-2">
            {party.isLoading ? <Spinner /> : (
              <ul className="divide-y divide-border/40">
                {party.data?.map((p) => (
                  <li key={p.party} className="flex items-center gap-3 px-3 py-3">
                    <PartyBadge party={p.party} />
                    <span className="flex-1 text-sm">{partyLabel(p.party)}</span>
                    <span className="tabular text-sm text-buy">{p.buyCount} buy</span>
                    <span className="tabular text-sm text-sell">{p.sellCount} sell</span>
                    <span className="tabular w-16 text-right font-bold">{p.tradeCount}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </section>

        <section>
          <SectionHeading title="By chamber" />
          <Panel className="p-2">
            {chamber.isLoading ? <Spinner /> : (
              <ul className="divide-y divide-border/40">
                {chamber.data?.map((c) => (
                  <li key={c.chamber} className="flex items-center gap-3 px-3 py-3">
                    <span className="flex-1 text-sm capitalize">{c.chamber}</span>
                    <span className="tabular text-sm text-buy">{c.buyCount} buy</span>
                    <span className="tabular text-sm text-sell">{c.sellCount} sell</span>
                    <span className="tabular w-16 text-right font-bold">{c.tradeCount}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </section>

        <section>
          <SectionHeading title="Most traded — Congress" />
          <Panel className="p-2">
            {polTickers.isLoading ? <Spinner /> : (
              <ul className="divide-y divide-border/40">
                {polTickers.data?.map((t) => (
                  <li key={t.ticker} className="flex items-center gap-3 px-3 py-3">
                    <TickerChip symbol={t.ticker} />
                    <span className="flex-1 text-xs text-muted-foreground">{t.uniqueTraders} traders</span>
                    <span className="tabular text-sm text-buy">{t.buyCount}</span>
                    <span className="tabular text-sm text-sell">{t.sellCount}</span>
                    <span className="tabular w-12 text-right font-bold">{t.tradeCount}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </section>

        <section>
          <SectionHeading title="Most traded — Insiders" />
          <Panel className="p-2">
            {corpTickers.isLoading ? <Spinner /> : (
              <ul className="divide-y divide-border/40">
                {corpTickers.data?.map((t) => (
                  <li key={t.ticker} className="flex items-center gap-3 px-3 py-3">
                    <TickerChip symbol={t.ticker} />
                    <span className="flex-1 text-xs text-muted-foreground">{t.tradeCount} trades</span>
                    <span className="tabular text-sm font-medium">{t.totalValue ? formatCurrency(t.totalValue) : ""}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </section>
      </div>

      <section className="mt-12">
        <SectionHeading title="Biggest congressional trades" />
        <Panel>
          {biggest.isLoading ? <Spinner /> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Trader</th><th className="px-4 py-3 font-medium">Ticker</th>
                    <th className="px-4 py-3 text-right font-medium">Amount (upper)</th>
                  </tr>
                </thead>
                <tbody>
                  {biggest.data?.map((t, i) => (
                    <tr key={i} className="border-b border-border/40">
                      <td className="px-4 py-3 font-medium">{t.traderName ?? t.name ?? "—"}</td>
                      <td className="px-4 py-3"><TickerChip symbol={t.ticker} /></td>
                      <td className="tabular px-4 py-3 text-right font-bold text-primary">{formatCurrency(t.amountHigh ?? t.totalValue ?? 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </section>
    </div>
  );
}
