/**
 * Typed client for the Political Trade Tracker API.
 * The backend is a separate live service; we call it directly over HTTP.
 */

export const API_BASE = "https://politicaltradetracker-production.up.railway.app";

type QueryValue = string | number | boolean | null | undefined;

function buildUrl(path: string, params?: Record<string, QueryValue>): string {
  const url = new URL(API_BASE + path);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

export async function apiGet<T>(
  path: string,
  params?: Record<string, QueryValue>,
  signal?: AbortSignal,
): Promise<T> {
  const res = await fetch(buildUrl(path, params), {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Request failed (${res.status}) for ${path}`);
  }
  return (await res.json()) as T;
}

/* ----------------------------- Shared types ----------------------------- */

export type TraderType = "politician" | "corporate";
export type Chamber = "house" | "senate";
export type Party = "D" | "R" | "I";

export interface Paginated<T> {
  total: number;
  page: number;
  pageSize: number;
}

export interface UnifiedTrade {
  traderType: TraderType;
  traderName: string;
  party: Party | null;
  chamber: Chamber | null;
  company: string | null;
  title: string | null;
  ticker: string;
  tradeType: string;
  amountLow: number | null;
  amountHigh: number | null;
  shares: number | null;
  pricePerShare: number | null;
  totalValue: number | null;
  transactionDate: string;
  filedDate: string;
}

export interface AllTradesResponse extends Paginated<UnifiedTrade> {
  trades: UnifiedTrade[];
}

export interface Politician {
  id: string;
  name: string;
  chamber: Chamber | null;
  party: Party | null;
  state: string | null;
  tradeCount: number;
}

/** Merge duplicate politician records that share a name; trade counts are summed. */
export function dedupePoliticiansByName(politicians: Politician[]): Politician[] {
  const groups = new Map<string, Politician[]>();
  for (const p of politicians) {
    const key = p.name.toLowerCase().trim();
    const group = groups.get(key);
    if (group) group.push(p);
    else groups.set(key, [p]);
  }

  return [...groups.values()].map((group) => {
    const primary = group.reduce((best, p) => (p.tradeCount > best.tradeCount ? p : best));
    return {
      ...primary,
      tradeCount: group.reduce((sum, p) => sum + p.tradeCount, 0),
    };
  });
}

export interface PoliticianTrade {
  id: string;
  ticker: string;
  assetName: string | null;
  tradeType: string;
  amountLow: number | null;
  amountHigh: number | null;
  transactionDate: string;
  filedDate: string;
}

export interface PoliticianProfile {
  politician: Omit<Politician, "tradeCount">;
  trades: PoliticianTrade[];
}

export interface PoliticianTradesResponse extends Paginated<unknown> {
  trades: Array<
    PoliticianTrade & {
      politician?: Omit<Politician, "tradeCount">;
      politicianName?: string;
      party?: Party | null;
      chamber?: Chamber | null;
    }
  >;
}

export interface CorporateInsider {
  id: string;
  name: string;
  company: string | null;
  ticker: string;
  title: string | null;
  tradeCount: number;
}

export interface CorporateTrade {
  id: string;
  ticker: string;
  tradeType: string;
  shares: number | null;
  pricePerShare: number | null;
  totalValue: number | null;
  transactionDate: string;
  filedDate: string;
  accessionNumber?: string | null;
}

export interface CorporateInsiderProfile {
  insider: Omit<CorporateInsider, "tradeCount">;
  trades: CorporateTrade[];
}

export interface CorporateTradesResponse extends Paginated<unknown> {
  trades: Array<
    CorporateTrade & {
      insider?: Omit<CorporateInsider, "tradeCount">;
      insiderName?: string;
      company?: string | null;
      title?: string | null;
    }
  >;
}

export interface TickerSummary {
  ticker: string;
  politicians: {
    buys: number;
    sells: number;
    total: number;
    mostRecent: { name: string; tradeType: string; filedDate: string } | null;
  };
  corporateInsiders: {
    buys: number;
    sells: number;
    total: number;
    totalValue: number;
    mostRecent: {
      name: string;
      title: string | null;
      tradeType: string;
      filedDate: string;
    } | null;
  };
}

export interface SimPolitician {
  id: string;
  name: string;
  party: Party | null;
  chamber: Chamber | null;
  state: string | null;
}

export interface LeaderboardEntry {
  politician: SimPolitician;
  portfolioValue: number;
  spyValue: number;
  portfolioReturn: number;
  spyReturn: number;
  alpha: number;
}

export interface SimPosition {
  ticker: string;
  tradeType: string;
  entryDate: string;
  entryPrice: number;
  currentPrice: number;
  positionSize: number;
  return: number;
}

export interface SimulatorResult {
  politicianId: string;
  politicianName: string;
  totalReturn: number;
  spyReturn: number;
  alpha: number;
  positions: SimPosition[];
  snapshots: Snapshot[];
}

export interface Snapshot {
  date: string;
  portfolioValue: number;
  spyValue: number;
}

export interface MostTradedTicker {
  ticker: string;
  tradeCount: number;
  buyCount: number;
  sellCount: number;
  uniqueTraders: number;
}

export interface PartyBreakdown {
  party: Party;
  tradeCount: number;
  buyCount: number;
  sellCount: number;
  uniqueTraders: number;
}

export interface ChamberBreakdown {
  chamber: Chamber;
  tradeCount: number;
  buyCount: number;
  sellCount: number;
}

export interface DisclosureLag {
  averageLagDays: number;
  maxLagDays: number;
  minLagDays: number;
  over30Days: number;
  over45Days: number;
}

/* ----------------------------- Formatters ----------------------------- */

export function formatCurrency(value: number | null | undefined, compact = true): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: compact && Math.abs(value) >= 10000 ? "compact" : "standard",
    maximumFractionDigits: compact && Math.abs(value) >= 10000 ? 1 : 0,
  }).format(value);
}

export function formatAmountRange(low: number | null, high: number | null): string {
  if (low === null && high === null) return "—";
  if (low !== null && high !== null) {
    return `${formatCurrency(low)} – ${formatCurrency(high)}`;
  }
  return formatCurrency(low ?? high);
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatPercent(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return `${value >= 0 ? "+" : ""}${(value * 100).toFixed(1)}%`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

const BUY_TYPES = new Set(["purchase", "buy", "grant", "option_exercise"]);
export function isBuy(tradeType: string): boolean {
  return BUY_TYPES.has(tradeType.toLowerCase());
}

export function tradeTypeLabel(tradeType: string): string {
  return tradeType
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export const POLITICIAN_TRADE_TYPE_OPTIONS = [
  { value: "purchase", label: "Purchase" },
  { value: "sale", label: "Sale" },
] as const;

export const CORPORATE_TRADE_TYPE_OPTIONS = [
  { value: "purchase", label: "Purchase" },
  { value: "sale", label: "Sale" },
  { value: "grant", label: "Grant" },
  { value: "option_exercise", label: "Option Exercise" },
  { value: "tax_withholding", label: "Tax Withholding" },
  { value: "gift", label: "Gift" },
] as const;

/** Trade types shown when both Congress and Insiders are included. */
export const ALL_TRADE_TYPE_OPTIONS = CORPORATE_TRADE_TYPE_OPTIONS;

export function mergePaginatedTrades(
  sources: UnifiedTrade[][],
  page: number,
  pageSize: number,
): UnifiedTrade[] {
  const merged = sources.flat().sort((a, b) => {
    const byFiled = b.filedDate.localeCompare(a.filedDate);
    return byFiled !== 0 ? byFiled : b.transactionDate.localeCompare(a.transactionDate);
  });
  const start = (page - 1) * pageSize;
  return merged.slice(start, start + pageSize);
}

export function toUnifiedPoliticianTrade(
  t: PoliticianTradesResponse["trades"][number],
): UnifiedTrade {
  const politician = t.politician;
  return {
    traderType: "politician",
    traderName: politician?.name ?? t.politicianName ?? "Unknown",
    party: politician?.party ?? t.party ?? null,
    chamber: politician?.chamber ?? t.chamber ?? null,
    company: null,
    title: null,
    ticker: t.ticker,
    tradeType: t.tradeType,
    amountLow: t.amountLow,
    amountHigh: t.amountHigh,
    shares: null,
    pricePerShare: null,
    totalValue: null,
    transactionDate: t.transactionDate,
    filedDate: t.filedDate,
  };
}

export function toUnifiedCorporateTrade(
  t: CorporateTradesResponse["trades"][number],
): UnifiedTrade {
  const insider = t.insider;
  return {
    traderType: "corporate",
    traderName: insider?.name ?? t.insiderName ?? "Unknown",
    party: null,
    chamber: null,
    company: insider?.company ?? t.company ?? null,
    title: insider?.title ?? t.title ?? null,
    ticker: t.ticker,
    tradeType: t.tradeType,
    amountLow: null,
    amountHigh: null,
    shares: t.shares,
    pricePerShare: t.pricePerShare,
    totalValue: t.totalValue,
    transactionDate: t.transactionDate,
    filedDate: t.filedDate,
  };
}

export function partyLabel(party: Party | null | undefined): string {
  if (party === "D") return "Democrat";
  if (party === "R") return "Republican";
  if (party === "I") return "Independent";
  return "—";
}
