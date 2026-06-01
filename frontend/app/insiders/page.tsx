"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search, Building2 } from "lucide-react";
import { insidersQuery } from "@/lib/queries";
import { Panel, Spinner, TickerChip } from "@/components/ui-bits";
import { Pagination } from "@/components/trades-table";

const PAGE_SIZE = 30;

export default function InsidersPage() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery(insidersQuery());

  const filtered = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    if (!needle) return data;
    return data.filter((i) =>
      i.name.toLowerCase().includes(needle) ||
      (i.company ?? "").toLowerCase().includes(needle) ||
      i.ticker.toLowerCase().includes(needle));
  }, [data, q]);

  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Corporate Insiders</h1>
      <p className="mt-2 text-muted-foreground">{data ? `${filtered.length.toLocaleString()} insiders` : "Loading insiders…"}</p>

      <div className="mt-6 max-w-md">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search name, company or ticker"
            className="w-full rounded-lg border border-border bg-card py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary" />
        </div>
      </div>

      {isLoading ? <Spinner /> : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((i) => (
              <Link key={i.id} href={`/insiders/${i.id}`} className="glass-panel flex items-center gap-3 rounded-xl p-4 transition-transform hover:scale-[1.01]">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-party-d/15 text-party-d"><Building2 className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{i.name}</div>
                  <div className="truncate text-xs text-muted-foreground">{[i.title, i.company].filter(Boolean).join(" · ") || i.company || "—"}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <TickerChip symbol={i.ticker} />
                  <span className="tabular text-xs text-muted-foreground">{i.tradeCount} trades</span>
                </div>
              </Link>
            ))}
          </div>
          {pageItems.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground">No insiders found.</p>}
          {filtered.length > PAGE_SIZE && (
            <Panel className="mt-6"><Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPage={setPage} /></Panel>
          )}
        </>
      )}
    </div>
  );
}
