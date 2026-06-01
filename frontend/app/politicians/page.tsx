"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { politiciansQuery } from "@/lib/queries";
import { dedupePoliticiansByName, partyLabel } from "@/lib/api";
import { Panel, Spinner, PartyBadge } from "@/components/ui-bits";
import { Pagination } from "@/components/trades-table";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 30;

export default function PoliticiansPage() {
  const [q, setQ] = useState("");
  const [party, setParty] = useState<"" | "D" | "R" | "I">("");
  const [chamber, setChamber] = useState<"" | "house" | "senate">("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery(politiciansQuery());
  const deduped = useMemo(() => (data ? dedupePoliticiansByName(data) : []), [data]);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return deduped.filter((p) =>
      (!needle || p.name.toLowerCase().includes(needle)) &&
      (!party || p.party === party) &&
      (!chamber || p.chamber === chamber));
  }, [deduped, q, party, chamber]);

  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Politicians</h1>
      <p className="mt-2 text-muted-foreground">{data ? `${filtered.length.toLocaleString()} members` : "Loading members…"}</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search by name"
            className="w-full rounded-lg border border-border bg-card py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary" />
        </div>
        <Segmented value={party} onChange={(v) => { setParty(v as typeof party); setPage(1); }}
          options={[{ v: "", label: "All parties" }, { v: "D", label: "D" }, { v: "R", label: "R" }, { v: "I", label: "I" }]} />
        <Segmented value={chamber} onChange={(v) => { setChamber(v as typeof chamber); setPage(1); }}
          options={[{ v: "", label: "Both" }, { v: "house", label: "House" }, { v: "senate", label: "Senate" }]} />
      </div>

      {isLoading ? <Spinner /> : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((p) => (
              <Link key={p.id} href={`/politicians/${p.id}`} className="glass-panel flex items-center gap-3 rounded-xl p-4 transition-transform hover:scale-[1.01]">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary font-display text-sm font-bold">
                  {p.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-semibold">{p.name}</span>
                    <PartyBadge party={p.party} />
                  </div>
                  <div className="text-xs capitalize text-muted-foreground">{p.chamber} · {partyLabel(p.party)}</div>
                </div>
                <span className="tabular text-right text-sm">
                  <span className="block font-bold text-primary">{p.tradeCount}</span>
                  <span className="text-xs text-muted-foreground">trades</span>
                </span>
              </Link>
            ))}
          </div>
          {pageItems.length === 0 && <p className="py-16 text-center text-sm text-muted-foreground">No members found.</p>}
          {filtered.length > PAGE_SIZE && (
            <Panel className="mt-6"><Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPage={setPage} /></Panel>
          )}
        </>
      )}
    </div>
  );
}

function Segmented({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { v: string; label: string }[] }) {
  return (
    <div className="flex rounded-lg border border-border bg-card p-1">
      {options.map((opt) => (
        <button key={opt.v} onClick={() => onChange(opt.v)}
          className={cn("rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            value === opt.v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
          {opt.label}
        </button>
      ))}
    </div>
  );
}
