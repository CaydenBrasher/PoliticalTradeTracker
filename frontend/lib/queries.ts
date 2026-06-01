import { queryOptions } from "@tanstack/react-query";
import {
  apiGet,
  mergePaginatedTrades,
  toUnifiedCorporateTrade,
  toUnifiedPoliticianTrade,
  type AllTradesResponse,
  type ChamberBreakdown,
  type CorporateInsider,
  type CorporateInsiderProfile,
  type CorporateTradesResponse,
  type DisclosureLag,
  type LeaderboardEntry,
  type MostTradedTicker,
  type PartyBreakdown,
  type Politician,
  type PoliticianProfile,
  type PoliticianTradesResponse,
  type SimulatorResult,
  type Snapshot,
  type TickerSummary,
  type UnifiedTrade,
} from "./api";

const FRESH = 60_000;

export interface AllTradesParams {
  page: number;
  pageSize: number;
  ticker?: string;
  traderType?: string;
}

export const allTradesQuery = (p: AllTradesParams) =>
  queryOptions({
    queryKey: ["all-trades", p],
    queryFn: ({ signal }) =>
      apiGet<AllTradesResponse>("/api/all-trades", { ...p }, signal),
    staleTime: FRESH,
  });

export interface TradesPageParams {
  page: number;
  pageSize: number;
  ticker?: string;
  traderType?: "" | "politician" | "corporate";
  tradeType?: string;
}

export const tradesPageQuery = (p: TradesPageParams) =>
  queryOptions({
    queryKey: ["trades-page", p],
    queryFn: async ({ signal }): Promise<AllTradesResponse> => {
      const tradeParams = {
        page: p.page,
        pageSize: p.pageSize,
        ticker: p.ticker,
        tradeType: p.tradeType,
      };

      if (p.tradeType && p.traderType === "politician") {
        const res = await apiGet<PoliticianTradesResponse>(
          "/api/politician-trades",
          tradeParams,
          signal,
        );
        return {
          total: res.total,
          page: res.page,
          pageSize: res.pageSize,
          trades: res.trades.map(toUnifiedPoliticianTrade),
        };
      }

      if (p.tradeType && p.traderType === "corporate") {
        const res = await apiGet<CorporateTradesResponse>(
          "/api/corporate-insider-trades",
          tradeParams,
          signal,
        );
        return {
          total: res.total,
          page: res.page,
          pageSize: res.pageSize,
          trades: res.trades.map(toUnifiedCorporateTrade),
        };
      }

      if (p.tradeType && !p.traderType) {
        const fetchSize = p.page * p.pageSize;
        const fetchParams = {
          page: 1,
          pageSize: fetchSize,
          ticker: p.ticker,
          tradeType: p.tradeType,
        };
        const [pol, corp] = await Promise.all([
          apiGet<PoliticianTradesResponse>("/api/politician-trades", fetchParams, signal),
          apiGet<CorporateTradesResponse>("/api/corporate-insider-trades", fetchParams, signal),
        ]);
        return {
          total: pol.total + corp.total,
          page: p.page,
          pageSize: p.pageSize,
          trades: mergePaginatedTrades(
            [pol.trades.map(toUnifiedPoliticianTrade), corp.trades.map(toUnifiedCorporateTrade)],
            p.page,
            p.pageSize,
          ),
        };
      }

      return apiGet<AllTradesResponse>(
        "/api/all-trades",
        {
          page: p.page,
          pageSize: p.pageSize,
          ticker: p.ticker,
          traderType: p.traderType || undefined,
        },
        signal,
      );
    },
    staleTime: FRESH,
  });

export const recentTradesQuery = () =>
  queryOptions({
    queryKey: ["all-trades", "recent"],
    queryFn: ({ signal }) =>
      apiGet<AllTradesResponse>("/api/all-trades", { page: 1, pageSize: 12 }, signal),
    staleTime: FRESH,
  });

export const politiciansQuery = () =>
  queryOptions({
    queryKey: ["politicians"],
    queryFn: ({ signal }) => apiGet<Politician[]>("/api/politicians", undefined, signal),
    staleTime: FRESH,
  });

export const politicianProfileQuery = (id: string) =>
  queryOptions({
    queryKey: ["politician", id],
    queryFn: ({ signal }) => apiGet<PoliticianProfile>(`/api/politicians/${id}`, undefined, signal),
    staleTime: FRESH,
  });

export interface PoliticianTradeParams {
  page: number;
  pageSize: number;
  ticker?: string;
  tradeType?: string;
  chamber?: string;
  party?: string;
}

export const politicianTradesQuery = (p: PoliticianTradeParams) =>
  queryOptions({
    queryKey: ["politician-trades", p],
    queryFn: ({ signal }) =>
      apiGet<PoliticianTradesResponse>("/api/politician-trades", { ...p }, signal),
    staleTime: FRESH,
  });

export const insidersQuery = () =>
  queryOptions({
    queryKey: ["insiders"],
    queryFn: ({ signal }) =>
      apiGet<CorporateInsider[]>("/api/corporate-insiders", undefined, signal),
    staleTime: FRESH,
  });

export const insiderProfileQuery = (id: string) =>
  queryOptions({
    queryKey: ["insider", id],
    queryFn: ({ signal }) =>
      apiGet<CorporateInsiderProfile>(`/api/corporate-insiders/${id}`, undefined, signal),
    staleTime: FRESH,
  });

export interface InsiderTradeParams {
  page: number;
  pageSize: number;
  ticker?: string;
  tradeType?: string;
}

export const insiderTradesQuery = (p: InsiderTradeParams) =>
  queryOptions({
    queryKey: ["insider-trades", p],
    queryFn: ({ signal }) =>
      apiGet<CorporateTradesResponse>("/api/corporate-insider-trades", { ...p }, signal),
    staleTime: FRESH,
  });

export const tickerSummaryQuery = (symbol: string) =>
  queryOptions({
    queryKey: ["ticker-summary", symbol],
    queryFn: ({ signal }) =>
      apiGet<TickerSummary>(`/api/ticker/${symbol}/summary`, undefined, signal),
    staleTime: FRESH,
  });

interface TickerDetail {
  ticker: string;
  politicians?: { trades?: unknown[] };
  corporateInsiders?: { trades?: unknown[] };
}

export const tickerDetailQuery = (symbol: string) =>
  queryOptions({
    queryKey: ["ticker", symbol],
    queryFn: ({ signal }) => apiGet<TickerDetail>(`/api/ticker/${symbol}`, undefined, signal),
    staleTime: FRESH,
  });

export const leaderboardQuery = (top = 25) =>
  queryOptions({
    queryKey: ["leaderboard", top],
    queryFn: ({ signal }) =>
      apiGet<LeaderboardEntry[]>("/api/simulator/leaderboard", { top }, signal),
    staleTime: FRESH,
  });

export const simulatorQuery = (id: string) =>
  queryOptions({
    queryKey: ["simulator", id],
    queryFn: ({ signal }) =>
      apiGet<SimulatorResult>(`/api/simulator/politician/${id}`, undefined, signal),
    staleTime: FRESH,
  });

export const snapshotsQuery = (id: string) =>
  queryOptions({
    queryKey: ["snapshots", id],
    queryFn: ({ signal }) =>
      apiGet<Snapshot[]>(`/api/simulator/politician/${id}/snapshots`, undefined, signal),
    staleTime: FRESH,
  });

/* ----- stats ----- */
export const mostTradedPoliticiansQuery = (top = 12) =>
  queryOptions({
    queryKey: ["stats", "pol-most-traded", top],
    queryFn: ({ signal }) =>
      apiGet<MostTradedTicker[]>("/api/stats/politicians/most-traded-tickers", { top }, signal),
    staleTime: FRESH,
  });

export const partyBreakdownQuery = () =>
  queryOptions({
    queryKey: ["stats", "party-breakdown"],
    queryFn: ({ signal }) =>
      apiGet<PartyBreakdown[]>("/api/stats/politicians/party-breakdown", undefined, signal),
    staleTime: FRESH,
  });

export const chamberBreakdownQuery = () =>
  queryOptions({
    queryKey: ["stats", "chamber-breakdown"],
    queryFn: ({ signal }) =>
      apiGet<ChamberBreakdown[]>("/api/stats/politicians/chamber-breakdown", undefined, signal),
    staleTime: FRESH,
  });

export const disclosureLagQuery = () =>
  queryOptions({
    queryKey: ["stats", "disclosure-lag"],
    queryFn: ({ signal }) =>
      apiGet<DisclosureLag>("/api/stats/politicians/disclosure-lag", undefined, signal),
    staleTime: FRESH,
  });

export interface BiggestTrade {
  traderName?: string;
  name?: string;
  ticker: string;
  amountHigh?: number;
  totalValue?: number;
  party?: string;
  company?: string;
  title?: string;
  shares?: number;
  pricePerShare?: number;
  transactionDate?: string;
}

export const biggestPoliticianTradesQuery = (top = 12) =>
  queryOptions({
    queryKey: ["stats", "pol-biggest", top],
    queryFn: ({ signal }) =>
      apiGet<BiggestTrade[]>("/api/stats/politicians/biggest-trades", { top }, signal),
    staleTime: FRESH,
  });

export const mostTradedCorporateQuery = (top = 12) =>
  queryOptions({
    queryKey: ["stats", "corp-most-traded", top],
    queryFn: ({ signal }) =>
      apiGet<(MostTradedTicker & { totalValue?: number; grantCount?: number; optionExerciseCount?: number })[]>(
        "/api/stats/corporate/most-traded-tickers",
        { top },
        signal,
      ),
    staleTime: FRESH,
  });

export const corporateLeaderboardQuery = (top = 12) =>
  queryOptions({
    queryKey: ["stats", "corp-leaderboard", top],
    queryFn: ({ signal }) =>
      apiGet<
        {
          name?: string;
          insider?: string;
          company?: string;
          title?: string;
          totalSold?: number;
          totalBought?: number;
          tradeCount?: number;
        }[]
      >("/api/stats/corporate/leaderboard", { top }, signal),
    staleTime: FRESH,
  });

export type { UnifiedTrade };
