"use client";
import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Search, ChevronDown } from "lucide-react";
import { tradesPageQuery } from "@/lib/queries";
import {
  ALL_TRADE_TYPE_OPTIONS, CORPORATE_TRADE_TYPE_OPTIONS, POLITICIAN_TRADE_TYPE_OPTIONS,
} from "@/lib/api";
import { UnifiedTradesTable, Pagination } from "@/components/trades-table";
import { Panel, Spinner } from "@/components/ui-bits";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 50;
type TraderType = "" | "politician" | "corporate";

const TRADER_TYPE_OPTIONS = [
  { v: "", label: "All" },
  { v: "politician", label: "Congress" },
  { v: "corporate", label: "Insiders" },
] as const;

function tradeTypeOptionsFor(t: TraderType) {
  if (t === "politician") return POLITICIAN_TRADE_TYPE_OPTIONS;
  if (t === "corporate") return CORPORATE_TRADE_TYPE_OPTIONS;
  return ALL_TRADE_TYPE_OPTIONS;
}
function isValidTradeType(t: TraderType, tt: string) {
  if (!tt) return true;
  return tradeTypeOptionsFor(t).some((o) => o.value === tt);
}

export default function TradesPage() {
  const [page, setPage] = useState(1);
  const [ticker, setTicker] = useState("");
  const [traderType, setTraderType] = useState<TraderType>("");
  const [tradeType, setTradeType] = useState("");

  const activeTradeType = isValidTradeType(traderType, tradeType) ? tradeType : "";

  const query = useQuery({
    ...tradesPageQuery({ page, pageSize: PAGE_SIZE, ticker, traderType, tradeType: activeTradeType }),
    placeholderData: keepPreviousData,
  });

  const tradeTypeOptions = tradeTypeOptionsFor(traderType);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">All Trades</h1>
      <p className="mt-2 text-muted-foreground">Combined feed of congressional and corporate insider disclosures.</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={ticker} onChange={(e) => { setTicker(e.target.value.toUpperCase()); setPage(1); }}
            placeholder="Filter by ticker (e.g. NVDA)"
            className="tabular w-full rounded-lg border border-border bg-card py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-primary" />
        </div>
        <div className="flex rounded-lg border border-border bg-card p-1">
          {TRADER_TYPE_OPTIONS.map((opt) => (
            <button key={opt.v}
              onClick={() => {
                const next = opt.v as TraderType;
                setTraderType(next);
                if (!isValidTradeType(next, tradeType)) setTradeType("");
                setPage(1);
              }}
              className={cn("rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                traderType === opt.v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
              {opt.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <select value={activeTradeType} onChange={(e) => { setTradeType(e.target.value); setPage(1); }}
            className={cn("appearance-none rounded-lg border border-border bg-card py-1.5 pl-3 pr-10 text-sm font-medium outline-none transition-colors focus:border-primary",
              activeTradeType ? "text-foreground" : "text-muted-foreground")}>
            <option value="">All Types</option>
            {tradeTypeOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>

      <Panel className="mt-6">
        {query.isLoading ? <Spinner /> : query.data ? (
          <>
            <div className={cn(query.isPlaceholderData && "opacity-60 transition-opacity")}>
              <UnifiedTradesTable trades={query.data.trades} />
            </div>
            <Pagination page={page} pageSize={PAGE_SIZE} total={query.data.total} onPage={setPage} />
          </>
        ) : null}
      </Panel>
    </div>
  );
}
