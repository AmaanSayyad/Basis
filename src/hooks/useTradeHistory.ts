"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildPnlSeries,
  buildPositions,
  listTrades,
  mergeRemoteTrades,
  portfolioStats,
  recordTrade,
  type TradeRecord,
} from "@/lib/trade-history";
import { fetchBasescanTradesClient } from "@/lib/wallet-history-client";
import { isSolanaAddress, type ChainMode } from "@/lib/chain-mode";
import { useChainMode } from "./useChainMode";
import { usePairs } from "./usePairs";

export function useTradeHistory(wallet?: string, chainHint?: ChainMode) {
  const { chainMode } = useChainMode();
  const chain: ChainMode =
    chainHint ??
    (wallet && isSolanaAddress(wallet) ? "solana" : chainMode);

  const [trades, setTrades] = useState<TradeRecord[]>([]);
  const [tick, setTick] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
  const { data } = usePairs({ sort: "trending", chain });

  const refresh = useCallback(() => {
    setTrades(listTrades(wallet, chain));
    setTick((n) => n + 1);
  }, [wallet, chain]);

  const syncFromChain = useCallback(async () => {
    if (!wallet) return { added: 0 };
    setSyncing(true);
    setSyncError(null);
    try {
      if (chain === "solana") {
        // Journal-first for Solana; optional future RPC signature sync.
        refresh();
        setLastSyncAt(new Date().toISOString());
        return { added: 0 };
      }

      const scanned = await fetchBasescanTradesClient(wallet).catch(
        () => [] as TradeRecord[],
      );

      let remote: TradeRecord[] = [];
      try {
        const res = await fetch(
          `/api/wallets/${encodeURIComponent(wallet)}/history`,
          { cache: "no-store" },
        );
        const json = (await res.json()) as {
          trades?: TradeRecord[];
          error?: string;
        };
        if (res.ok) remote = json.trades ?? [];
      } catch {
        /* optional */
      }

      const added = mergeRemoteTrades(scanned) + mergeRemoteTrades(remote);
      refresh();
      window.dispatchEvent(new Event("basis-trades"));
      setLastSyncAt(new Date().toISOString());
      return { added };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Sync failed";
      setSyncError(msg);
      return { added: 0 };
    } finally {
      setSyncing(false);
    }
  }, [wallet, chain, refresh]);

  useEffect(() => {
    refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key === "basis.trades.v1") refresh();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("basis-trades", refresh as EventListener);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("basis-trades", refresh as EventListener);
    };
  }, [refresh]);

  useEffect(() => {
    if (!wallet) return;
    void syncFromChain();
  }, [wallet, chain]); // eslint-disable-line react-hooks/exhaustive-deps

  const marks = useMemo(() => {
    const m: Record<string, number> = {};
    for (const p of data?.pairs ?? []) {
      const key = chain === "solana" ? p.address : p.address.toLowerCase();
      m[key] = p.priceUsd;
    }
    for (const t of trades) {
      const k =
        chain === "solana" ? t.tokenAddress : t.tokenAddress.toLowerCase();
      if (m[k] == null && t.priceUsd > 0) m[k] = t.priceUsd;
    }
    return m;
  }, [data?.pairs, trades, chain]);

  const positions = useMemo(
    () => buildPositions(trades, marks),
    [trades, marks],
  );
  const series = useMemo(
    () => buildPnlSeries(trades, marks),
    [trades, marks, tick],
  );
  const stats = useMemo(
    () => portfolioStats(positions, trades),
    [positions, trades],
  );

  const addTrade = useCallback(
    (input: Omit<TradeRecord, "id" | "createdAt">) => {
      const row = recordTrade({ ...input, chain: input.chain ?? chain });
      refresh();
      window.dispatchEvent(new Event("basis-trades"));
      return row;
    },
    [refresh, chain],
  );

  return {
    trades,
    positions,
    series,
    stats,
    marks,
    refresh,
    addTrade,
    syncFromChain,
    syncing,
    syncError,
    lastSyncAt,
    chain,
  };
}
