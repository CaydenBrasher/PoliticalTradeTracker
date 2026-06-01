"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Trophy } from "lucide-react";
import { leaderboardQuery } from "@/lib/queries";
import { formatCurrency, formatPercent, partyLabel } from "@/lib/api";
import { Panel, Spinner, PartyBadge, ReturnValue } from "@/components/ui-bits";

export default function SimulatorPage() {
  const { data, isLoading } = useQuery(leaderboardQuery(50));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Simulator Leaderboard</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Each politician&apos;s disclosed trades are mirrored with a $10,000 notional position entered the day after disclosure, then measured against the S&amp;P 500. Alpha is outperformance vs SPY.
      </p>

      <Panel className="mt-8">
        {isLoading ? <Spinner /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3 font-medium">#</th><th className="px-4 py-3 font-medium">Politician</th>
                  <th className="px-4 py-3 text-right font-medium">Portfolio</th><th className="px-4 py-3 text-right font-medium">Return</th>
                  <th className="px-4 py-3 text-right font-medium">SPY</th><th className="px-4 py-3 text-right font-medium">Alpha</th>
                </tr>
              </thead>
              <tbody>
                {data?.map((e, i) => (
                  <tr key={e.politician.id} className="border-b border-border/40 hover:bg-accent/40">
                    <td className="tabular px-4 py-3 font-bold text-muted-foreground">
                      {i < 3 ? <Trophy className={i === 0 ? "h-4 w-4 text-primary" : i === 1 ? "h-4 w-4 text-muted-foreground" : "h-4 w-4 text-sell/70"} /> : i + 1}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/politicians/${e.politician.id}`} className="flex items-center gap-2 font-medium hover:text-primary">
                        {e.politician.name}<PartyBadge party={e.politician.party} />
                      </Link>
                      <span className="text-xs capitalize text-muted-foreground">{partyLabel(e.politician.party)} · {e.politician.chamber}</span>
                    </td>
                    <td className="tabular px-4 py-3 text-right">{formatCurrency(e.portfolioValue)}</td>
                    <td className="px-4 py-3 text-right"><ReturnValue value={e.portfolioReturn} /></td>
                    <td className="tabular px-4 py-3 text-right text-muted-foreground">{formatPercent(e.spyReturn)}</td>
                    <td className="px-4 py-3 text-right"><ReturnValue value={e.alpha} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
