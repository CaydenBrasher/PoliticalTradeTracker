"use client";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { Snapshot } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/api";

export function PortfolioChart({ snapshots }: { snapshots: Snapshot[] }) {
  const data = snapshots.map((s) => ({
    date: s.date,
    Portfolio: Number(s.portfolioValue),
    SPY: Number(s.spyValue),
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="gPortfolio" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="oklch(0.78 0.16 295)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="oklch(0.78 0.16 295)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gSpy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="oklch(0.65 0.16 250)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="oklch(0.65 0.16 250)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.3 0.02 256)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(v) => formatDate(v as string)}
            stroke="oklch(0.68 0.018 252)" fontSize={11} tickLine={false} minTickGap={40} />
          <YAxis stroke="oklch(0.68 0.018 252)" fontSize={11} tickLine={false}
            tickFormatter={(v) => formatCurrency(v as number)} width={56} />
          <Tooltip
            contentStyle={{ background: "oklch(0.2 0.02 256)", border: "1px solid oklch(0.34 0.02 256)", borderRadius: 10, fontSize: 12 }}
            labelStyle={{ color: "oklch(0.68 0.018 252)" }}
            labelFormatter={(v) => formatDate(v as string)}
            formatter={(value: number, name) => [formatCurrency(value, false), name]}
          />
          <Area type="monotone" dataKey="SPY" stroke="oklch(0.65 0.16 250)" strokeWidth={2} fill="url(#gSpy)" />
          <Area type="monotone" dataKey="Portfolio" stroke="oklch(0.78 0.16 295)" strokeWidth={2.5} fill="url(#gPortfolio)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
