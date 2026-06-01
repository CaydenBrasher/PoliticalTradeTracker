"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Building2, Landmark, Trophy, Clock } from "lucide-react";
import {
  recentTradesQuery, leaderboardQuery, mostTradedPoliticiansQuery, disclosureLagQuery,
} from "@/lib/queries";
import { formatPercent, partyLabel } from "@/lib/api";
import { UnifiedTradesTable } from "@/components/trades-table";
import {
  Panel, SectionHeading, Spinner, StatCard, TickerChip, PartyBadge, ReturnValue,
} from "@/components/ui-bits";

export default function Home() {
  const recent = useQuery(recentTradesQuery());
  const leaders = useQuery(leaderboardQuery(5));
  const topTickers = useQuery(mostTradedPoliticiansQuery(6));
  const lag = useQuery(disclosureLagQuery());

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-buy" />
              Live disclosures · STOCK Act &amp; SEC Form 4
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              DisClosed.<br />
              <span className="text-primary">Congress &amp; insider trades.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              One unified feed of every politician and corporate insider stock trade — fully
              disclosed, with deep filters, ticker breakdowns, disclosure-lag analytics, and a
              mirror-portfolio simulator measured against the S&amp;P 500.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/trades" className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground transition-transform hover:scale-[1.02]">
                Browse all trades <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/simulator" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card/50 px-5 py-3 font-semibold transition-colors hover:bg-accent">
                <Trophy className="h-4 w-4 text-primary" /> Simulator leaderboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Tracked Trades" value={recent.data ? recent.data.total.toLocaleString() : "—"} sub="Politicians + insiders" accent="primary" />
          <StatCard label="Avg Disclosure Lag" value={lag.data ? `${Math.round(lag.data.averageLagDays)}d` : "—"} sub={lag.data ? `${lag.data.over45Days} over legal 45-day limit` : undefined} />
          <StatCard label="Top Simulated Return" value={leaders.data?.[0] ? formatPercent(leaders.data[0].portfolioReturn) : "—"} sub={leaders.data?.[0]?.politician.name} accent="buy" />
          <StatCard label="Most Traded" value={topTickers.data?.[0]?.ticker ?? "—"} sub={topTickers.data?.[0] ? `${topTickers.data[0].tradeCount} trades` : undefined} />
        </div>

        <section className="mt-14">
          <SectionHeading title="Latest disclosures" subtitle="The most recently filed trades across Congress and corporate insiders"
            action={<Link href="/trades" className="text-sm font-medium text-primary hover:underline">View all →</Link>} />
          <Panel>
            {recent.isLoading ? <Spinner /> : recent.data ? <UnifiedTradesTable trades={recent.data.trades} /> : null}
          </Panel>
        </section>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          <section>
            <SectionHeading title="Simulator leaders"
              action={<Link href="/simulator" className="text-sm font-medium text-primary hover:underline">Full board →</Link>} />
            <Panel className="p-2">
              {leaders.isLoading ? <Spinner /> : (
                <ul className="divide-y divide-border/40">
                  {leaders.data?.map((e, i) => (
                    <li key={e.politician.id}>
                      <Link href={`/politicians/${e.politician.id}`} className="flex items-center gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-accent/40">
                        <span className="tabular w-6 text-center text-sm font-bold text-muted-foreground">{i + 1}</span>
                        <Trophy className={i === 0 ? "h-4 w-4 text-primary" : "h-4 w-4 text-muted-foreground/40"} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 font-medium">
                            <span className="truncate">{e.politician.name}</span>
                            <PartyBadge party={e.politician.party} />
                          </div>
                          <div className="text-xs text-muted-foreground">{partyLabel(e.politician.party)} · {e.politician.chamber}</div>
                        </div>
                        <div className="text-right">
                          <ReturnValue value={e.portfolioReturn} />
                          <div className="tabular text-xs text-muted-foreground">α {formatPercent(e.alpha)}</div>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </section>

          <section>
            <SectionHeading title="Most-traded by Congress" />
            <Panel className="p-2">
              {topTickers.isLoading ? <Spinner /> : (
                <ul className="divide-y divide-border/40">
                  {topTickers.data?.map((t) => (
                    <li key={t.ticker} className="flex items-center gap-3 px-3 py-3">
                      <TickerChip symbol={t.ticker} />
                      <div className="tabular flex-1 text-sm text-muted-foreground">{t.uniqueTraders} traders</div>
                      <div className="flex items-center gap-3 text-sm">
                        <span className="tabular text-buy">{t.buyCount} buy</span>
                        <span className="tabular text-sell">{t.sellCount} sell</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </section>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          <ExploreCard href="/politicians" icon={<Landmark className="h-5 w-5" />} title="Politicians" desc="Browse members of Congress and their full trade histories." />
          <ExploreCard href="/insiders" icon={<Building2 className="h-5 w-5" />} title="Corporate Insiders" desc="Executives and directors filing SEC Form 4 transactions." />
          <ExploreCard href="/stats" icon={<Clock className="h-5 w-5" />} title="Analytics" desc="Party splits, late filers, biggest trades and disclosure lag." />
        </div>
      </div>
    </div>
  );
}

function ExploreCard({ href, icon, title, desc }: { href: string; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Link href={href} className="glass-panel group rounded-xl p-5 transition-transform hover:scale-[1.01]">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">{icon}</span>
      <h3 className="mt-3 flex items-center gap-1 text-lg font-bold">
        {title}
        <ArrowRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
    </Link>
  );
}
