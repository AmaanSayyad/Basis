"use client";

import { useQuery } from "@tanstack/react-query";
import type { BasisPair } from "@/lib/types";

type PairsResponse = {
  pairs: BasisPair[];
  marketOpen: boolean;
  fetchedAt: string;
};

export function usePairs(opts?: { stock?: string; sort?: string }) {
  const stock = opts?.stock ?? "";
  const sort = opts?.sort ?? "trending";

  return useQuery({
    queryKey: ["pairs", stock, sort],
    queryFn: async (): Promise<PairsResponse> => {
      const params = new URLSearchParams({
        sort: sort === "new" || sort === "newest" ? "newest" : "trending",
        limit: "25",
      });
      if (stock && stock !== "ALL") params.set("stock", stock);
      const res = await fetch(`/api/pairs?${params}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || "Failed to fetch pairs");
      }
      return {
        pairs: json.pairs ?? [],
        marketOpen: Boolean(json.marketOpen),
        fetchedAt: json.fetchedAt ?? new Date().toISOString(),
      };
    },
    // Keep o1 keyless quota for swaps - lists are cheap but add up
    staleTime: 90_000,
    refetchInterval: 120_000,
    refetchOnWindowFocus: false,
    retry: 1,
    retryDelay: 5000,
  });
}

export function usePair(address: string) {
  return useQuery({
    queryKey: ["pair", address],
    queryFn: async (): Promise<BasisPair> => {
      const res = await fetch(`/api/pairs/${address}`);
      if (!res.ok) throw new Error("Not found");
      const json = await res.json();
      return json.pair;
    },
    enabled: Boolean(address),
    refetchInterval: 15_000,
  });
}

export type TokenSearchPayload = {
  pairs: BasisPair[];
  degraded?: boolean;
  invalidAddress?: boolean;
};

/** Remote o1 search across RWA + standard launches (address, symbol, name…). */
export function useTokenSearch(q: string, enabled = true) {
  const query = q.trim();
  return useQuery({
    queryKey: ["token-search", query],
    queryFn: async (): Promise<TokenSearchPayload> => {
      const res = await fetch(
        `/api/pairs/search?q=${encodeURIComponent(query)}&market=all&limit=25`,
        { cache: "no-store" },
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Search failed");
      return {
        pairs: json.pairs ?? [],
        degraded: Boolean(json.degraded),
        invalidAddress: Boolean(json.invalidAddress),
      };
    },
    enabled: enabled && query.length >= 1,
    staleTime: 15_000,
  });
}
