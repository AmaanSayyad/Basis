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
      const params = new URLSearchParams({ sort, limit: "60" });
      if (stock && stock !== "ALL") params.set("stock", stock);
      const res = await fetch(`/api/pairs?${params}`);
      if (!res.ok) throw new Error("Failed to fetch pairs");
      return res.json();
    },
    refetchInterval: 20_000,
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
