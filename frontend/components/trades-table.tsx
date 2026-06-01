"use client";
import Link from "next/link";
import {
  type UnifiedTrade,
  formatAmountRange,
  formatCurrency,
  formatDate,
  formatNumber,
} from "@/lib/api";
import { PartyBadge, TickerChip, TradeTypeBadge, TraderTypeBadge } from "./ui-bits";

function valueDisplay(t: UnifiedTrade): string {
  if (t.traderType === "corporate") {
    return t.totalValue ? formatCurrency(t.totalValue) : "—";
  }
  return formatAmountRange(t.amountLow, t.amountHigh);
}

export function UnifiedTradesTable({ trades }: { trades: UnifiedTrade[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-sm">
        <thead>
          <tr className="border-b border-border/60 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <th className="px-4 py-3 font-medium">Trader</th>
            <th className="px-4 py-3 font-medium">Ticker</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 text-right font-medium">Value</th>
            <th className="px-4 py-3 font-medium">Transaction</th>
            <th className="px-4 py-3 font-medium">Filed</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((t, i) => (
            <tr
              key={`${t.traderName}-${t.ticker}-${t.transactionDate}-${i}`}
              className="border-b border-border/40 transition-colors hover:bg-accent/40"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <TraderTypeBadge type={t.traderType} />
                  <div>
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className="line-clamp-1">{t.traderName}</span>
                      {t.party && <PartyBadge party={t.party} />}
                    </div>
                    <div className="text-xs text-muted-foreground line-clamp-1">
                      {t.traderType === "politician"
                        ? `${t.chamber ?? ""}`.replace(/^\w/, (c) => c.toUpperCase()) || "Congress"
                        : [t.title, t.company].filter(Boolean).join(" · ") || t.company}
                    </div>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3"><TickerChip symbol={t.ticker} /></td>
              <td className="px-4 py-3"><TradeTypeBadge tradeType={t.tradeType} /></td>
              <td className="px-4 py-3 text-right">
                <div className="tabular font-medium">{valueDisplay(t)}</div>
                {t.traderType === "corporate" && t.shares ? (
                  <div className="tabular text-xs text-muted-foreground">
                    {formatNumber(t.shares)} sh
                    {t.pricePerShare ? ` @ ${formatCurrency(t.pricePerShare, false)}` : ""}
                  </div>
                ) : null}
              </td>
              <td className="tabular px-4 py-3 text-muted-foreground">{formatDate(t.transactionDate)}</td>
              <td className="tabular px-4 py-3 text-muted-foreground">{formatDate(t.filedDate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {trades.length === 0 && (
        <p className="py-12 text-center text-sm text-muted-foreground">No trades match your filters.</p>
      )}
    </div>
  );
}

export function Pagination({
  page, pageSize, total, onPage,
}: { page: number; pageSize: number; total: number; onPage: (p: number) => void }) {
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <div className="flex items-center justify-between gap-4 border-t border-border/60 px-4 py-3 text-sm">
      <span className="tabular text-muted-foreground">
        {from.toLocaleString()}–{to.toLocaleString()} of {total.toLocaleString()}
      </span>
      <div className="flex items-center gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="rounded-md border border-border px-3 py-1.5 font-medium transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >Prev</button>
        <span className="tabular text-muted-foreground">{page} / {lastPage}</span>
        <button
          disabled={page >= lastPage}
          onClick={() => onPage(page + 1)}
          className="rounded-md border border-border px-3 py-1.5 font-medium transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
        >Next</button>
      </div>
    </div>
  );
}
