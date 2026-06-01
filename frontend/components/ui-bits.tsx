"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { isBuy, tradeTypeLabel, partyLabel, type Party } from "@/lib/api";

export function TradeTypeBadge({ tradeType }: { tradeType: string }) {
  const buy = isBuy(tradeType);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
        buy ? "bg-buy/15 text-buy" : "bg-sell/15 text-sell",
      )}
    >
      {buy ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {tradeTypeLabel(tradeType)}
    </span>
  );
}

export function PartyBadge({ party }: { party: Party | null | undefined }) {
  if (!party) return <span className="text-muted-foreground">—</span>;
  const color =
    party === "D" ? "text-party-d" : party === "R" ? "text-party-r" : "text-party-i";
  const bg =
    party === "D" ? "bg-party-d/15" : party === "R" ? "bg-party-r/15" : "bg-party-i/15";
  return (
    <span
      className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold", color, bg)}
      title={partyLabel(party)}
    >
      {party}
    </span>
  );
}

export function TraderTypeBadge({ type }: { type: "politician" | "corporate" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        type === "politician" ? "bg-primary/15 text-primary" : "bg-party-d/15 text-party-d",
      )}
    >
      {type === "politician" ? "Congress" : "Insider"}
    </span>
  );
}

export function TickerChip({ symbol }: { symbol: string }) {
  return (
    <Link
      href={`/ticker/${symbol}`}
      className="tabular inline-flex items-center rounded bg-secondary px-2 py-0.5 text-xs font-semibold text-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
    >
      {symbol}
    </Link>
  );
}

export function StatCard({
  label, value, sub, accent,
}: {
  label: string; value: ReactNode; sub?: ReactNode;
  accent?: "primary" | "buy" | "sell" | "default";
}) {
  const accentClass =
    accent === "primary" ? "text-primary"
    : accent === "buy" ? "text-buy"
    : accent === "sell" ? "text-sell"
    : "text-foreground";
  return (
    <div className="glass-panel rounded-xl p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn("tabular mt-2 text-2xl font-bold sm:text-3xl", accentClass)}>{value}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

export function SectionHeading({
  title, subtitle, action,
}: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("glass-panel overflow-hidden rounded-xl", className)}>{children}</div>;
}

export function Spinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <div className="py-16 text-center text-sm text-muted-foreground">{message}</div>;
}

export function ErrorState({ message }: { message?: string }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6">
      <h1 className="text-2xl font-bold">Couldn&apos;t load data</h1>
      <p className="mt-2 text-muted-foreground">{message ?? "The trade API didn't respond. Try again shortly."}</p>
    </div>
  );
}

export function ReturnValue({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return <span>—</span>;
  const positive = value >= 0;
  return (
    <span className={cn("tabular font-semibold", positive ? "text-buy" : "text-sell")}>
      {positive ? "+" : ""}{(value * 100).toFixed(1)}%
    </span>
  );
}
