"use client";

import { useQuery } from "@tanstack/react-query";
import type { BasisPair } from "@/lib/types";
import type { ChainMode } from "@/lib/chain-mode";
import { isSolanaAddress } from "@/lib/chain-mode";
import { useChainMode } from "./useChainMode";

type PairsResponse = {
  pairs: BasisPair[];
  marketOpen: boolean;
  fetchedAt: string;
  chain: ChainMode;
};

export function usePairs(opts?: {
  stock?: string;
  sort?: string;
  chain?: ChainMode;
}) {
  const { chainMode } = useChainMode();
  const chain = opts?.chain ?? chainMode;
  const stock = opts?.stock ?? "";
  const sort = opts?.sort ?? "trending";

  return useQuery({
    queryKey: ["pairs", chain, stock, sort],
    queryFn: async (): Promise<PairsResponse> => {
      const params = new URLSearchParams({
        sort: sort === "new" || sort === "newest" ? "newest" : "trending",
        limit: "25",
        chain,
      });
      if (chain === "base" && stock && stock !== "ALL") params.set("stock", stock);
      const res = await fetch(`/api/pairs?${params}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || "Failed to fetch pairs");
      }
      return {
        pairs: json.pairs ?? [],
        marketOpen: Boolean(json.marketOpen),
        fetchedAt: json.fetchedAt ?? new Date().toISOString(),
        chain,
      };
    },
    staleTime: chain === "solana" ? 45_000 : 90_000,
    refetchInterval: chain === "solana" ? 60_000 : 120_000,
    refetchOnWindowFocus: false,
    retry: 1,
    retryDelay: 5000,
  });
}

export function usePair(address: string, chainHint?: ChainMode) {
  const { chainMode } = useChainMode();
  const chain =
    chainHint ??
    (isSolanaAddress(address) ? "solana" : chainMode);

  return useQuery({
    queryKey: ["pair", chain, address],
    queryFn: async (): Promise<BasisPair> => {
      const res = await fetch(
        `/api/pairs/${encodeURIComponent(address)}?chain=${chain}`,
      );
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

/** Remote search (Base o1 + DexScreener, or Solana DexScreener). */
export function useTokenSearch(
  q: string,
  enabled = true,
  chainOverride?: ChainMode,
) {
  const { chainMode } = useChainMode();
  const query = q.trim();
  const chain =
    chainOverride ??
    (isSolanaAddress(query) ? "solana" : chainMode);

  return useQuery({
    queryKey: ["token-search", chain, query],
    queryFn: async (): Promise<TokenSearchPayload> => {
      const res = await fetch(
        `/api/pairs/search?q=${encodeURIComponent(query)}&market=all&limit=25&chain=${chain}`,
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
