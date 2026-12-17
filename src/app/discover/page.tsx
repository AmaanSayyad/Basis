"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Bell, Search, SlidersHorizontal, Star, Trophy } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TickerTape } from "@/components/ticker-tape";
import { PairTable } from "@/components/pair-table";
import { PairAvatar } from "@/components/pair-avatar";
import { BasisLogo } from "@/components/basis-logo";
import { LiveFeed } from "@/components/live-feed";
import { SideRail, type RailTab } from "@/components/side-rail";
import { usePairs, useTokenSearch } from "@/hooks/usePairs";
import { useChainMode } from "@/hooks/useChainMode";
import { useWatchlist } from "@/hooks/useWatchlist";
import { isSolanaAddress } from "@/lib/chain-mode";
import { stockLogoUrl } from "@/lib/logos";
import {
  filterPairsLocally,
  normalizeContractQuery,
} from "@/lib/o1-search-local";
import { cn, formatUsd } from "@/lib/utils";

const STOCKS = ["ALL", "NVDA", "ANT", "TSLA", "AAPL", "META", "AMZN", "MSTR"] as const;
const LISTS = ["Trending", "New", "Watchlist"] as const;
const EVM_ADDR_RE = /^0x[a-fA-F0-9]{40}$/;

export default function DiscoverPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isSolana, chainMode } = useChainMode();
  const [list, setList] = useState<(typeof LISTS)[number]>("Trending");
  const [stock, setStock] = useState<string>("ALL");
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [debouncedQuery, setDebouncedQuery] = useState(query);
  const initialRail = (searchParams.get("tab") as RailTab) || "feed";
  const [rail, setRail] = useState<RailTab>(
    ["feed", "watch", "board", "following"].includes(initialRail)
      ? initialRail
      : "feed",
  );
  const [quickBuy, setQuickBuy] = useState(50);
  const [minVol, setMinVol] = useState(0);

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
  }, [searchParams]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query.trim()), 280);
    return () => clearTimeout(t);
  }, [query]);

  const searching = debouncedQuery.length >= 1;
  const { data, isLoading, isFetching, isError, error, refetch } = usePairs({
    stock: isSolana ? undefined : stock === "ALL" ? undefined : stock,
    sort: list === "New" ? "newest" : "trending",
    chain: chainMode,
  });
  const { data: searchPayload, isFetching: isSearching } = useTokenSearch(
    debouncedQuery,
    searching,
    chainMode,
  );
  const { ids, toggle, has } = useWatchlist();

  const pairs = useMemo(() => {
    if (searching) {
      const addrKey = (a: string) =>
        isSolana || isSolanaAddress(a) ? a : a.toLowerCase();
      const { candidates } = isSolana
        ? { candidates: [] as string[] }
        : normalizeContractQuery(debouncedQuery);
      const byId = new Map(
        (searchPayload?.pairs ?? []).map((p) => [addrKey(p.address), p]),
      );
      if (!isSolana) {
        for (const p of filterPairsLocally(
          data?.pairs ?? [],
          debouncedQuery,
          candidates,
        )) {
          byId.set(addrKey(p.address), p);
        }
      } else {
        const q = debouncedQuery.toLowerCase();
        for (const p of data?.pairs ?? []) {
          if (
            p.symbol.toLowerCase().includes(q) ||
            p.name.toLowerCase().includes(q) ||
            p.address === debouncedQuery
          ) {
            byId.set(addrKey(p.address), p);
          }
        }
      }
      let rows = [...byId.values()];
      if (!isSolana && stock !== "ALL") {
        rows = rows.filter(
          (p) => p.stockSymbol.toUpperCase() === stock.toUpperCase(),
        );
      }
      if (minVol > 0) rows = rows.filter((p) => p.volume24h >= minVol);
      return rows;
    }

    let rows = data?.pairs ?? [];
    if (list === "Watchlist") {
      rows = rows.filter((p) => ids.includes(p.id));
    }
    if (minVol > 0) rows = rows.filter((p) => p.volume24h >= minVol);
    return rows;
  }, [
    searching,
    searchPayload?.pairs,
    debouncedQuery,
    data?.pairs,
    list,
    ids,
    stock,
    minVol,
    isSolana,
  ]);

  const watchedPairs = useMemo(
    () => (data?.pairs ?? []).filter((p) => ids.includes(p.id)),
    [data?.pairs, ids],
  );

  return (
    <div className="relative min-h-screen bg-black">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 overflow-hidden opacity-40">
        <img src="/brand/wave.svg" alt="" className="h-full w-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black" />
      </div>

      <div className="relative z-[1]">
        <SiteHeader solid marketOpen={data?.marketOpen} />
        <TickerTape pairs={data?.pairs ?? []} />

        <main className="mx-auto max-w-[1600px] px-3 py-4 sm:px-5 sm:py-5">
          <div className="mb-4 flex flex-col gap-3 sm:mb-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xl font-bold tracking-tight sm:text-3xl"
              >
                {isSolana ? "Discover Solana tape" : "Discover stock pairs"}
              </motion.h1>
              <p className="mt-1.5 text-sm text-[var(--fog)]">
                {isSolana
                  ? "Community and pump-style Solana tokens via DexScreener - swap with Jupiter."
                  : "Live stock-paired launches quoted against Base tokenized stocks - scan basis, volume, and flow."}
                {isFetching && (
                  <span className="ml-2 mono text-[10px] text-[var(--base-cerulean)]">
                    syncing
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="scroll-x-mobile max-w-full rounded-full border border-[var(--line)] bg-[var(--gray-0)] p-1">
                {LISTS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setList(item)}
                    className={cn(
                      "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                      list === item
                        ? "bg-[var(--base-blue-ui)] text-white"
                        : "text-[var(--fog)] hover:text-white",
                    )}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--gray-0)] px-3 py-2 text-xs">
                <span className="text-[var(--steel)]">Quick buy</span>
                <input
                  type="number"
                  min={5}
                  value={quickBuy}
                  onChange={(e) => setQuickBuy(Number(e.target.value) || 5)}
                  className="mono w-14 bg-transparent outline-none sm:w-16"
                />
              </label>
            </div>
          </div>

          <div className="mb-4 flex flex-col gap-3 lg:flex-row">
            <div data-guide="search" className="relative flex-1">
              <Search
                size={16}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--steel)]"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  const q = query.trim();
                  if (EVM_ADDR_RE.test(q) || isSolanaAddress(q)) {
                    router.push(`/token/${q}`);
                    return;
                  }
                  router.push(
                    q ? `/discover?q=${encodeURIComponent(q)}` : "/discover",
                  );
                }}
                placeholder={
                  isSolana
                    ? "Search mint or symbol on Solana"
                    : "Search any token - symbol, name, or 0x contract"
                }
                className="w-full rounded-full border border-[var(--line)] bg-[var(--gray-0)] py-2.5 pr-3 pl-10 text-sm outline-none focus:border-[var(--base-blue-ui)]"
              />
            </div>
            {!isSolana && (
            <div data-guide="stocks" className="scroll-x-mobile -mx-1 px-1">
              {STOCKS.map((s) => {
                const active = stock === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStock(s)}
                    title={s}
                    aria-label={s === "ALL" ? "All stocks" : s}
                    aria-pressed={active}
                    className={cn(
                      "flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-2.5 transition",
                      active
                        ? "border-[var(--base-blue-ui)] bg-[var(--signal-dim)] text-white"
                        : "border-[var(--line)] bg-[var(--gray-0)] text-[var(--fog)] hover:border-[var(--line-strong)] hover:text-white",
                    )}
                  >
                    {s === "ALL" ? (
                      <BasisLogo size={18} className="h-[18px] w-[18px]" alt="" />
                    ) : (
                      <Image
                        src={stockLogoUrl(s)}
                        alt=""
                        width={20}
                        height={20}
                        className="h-5 w-5 rounded-full object-cover"
                        unoptimized
                      />
                    )}
                    <span className="mono text-[11px] font-semibold">{s}</span>
                  </button>
                );
              })}
            </div>
            )}
          </div>

          <div className="mb-4 flex flex-col gap-2 text-xs text-[var(--steel)] sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <div className="scroll-x-mobile items-center">
              <SlidersHorizontal size={14} className="shrink-0" />
              <span className="shrink-0">Min 24h vol</span>
              {[0, 10_000, 50_000, 100_000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setMinVol(v)}
                  className={cn(
                    "shrink-0 rounded-full border px-2.5 py-1 mono",
                    minVol === v
                      ? "border-[var(--base-blue-ui)] text-[var(--base-cerulean)]"
                      : "border-[var(--line)]",
                  )}
                >
                  {v === 0 ? "Any" : formatUsd(v)}
                </button>
              ))}
            </div>
            <span className="mono sm:ml-auto">
              {pairs.length} {searching ? "results" : "pairs"}
              {searching && isSearching ? " · searching" : ""}
              {!searching && isFetching ? " · syncing" : ""}
              {!isSolana && data?.marketOpen === false
                ? " · after hours risk on"
                : ""}
              {isSolana ? " · Solana mainnet" : ""}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[88px_minmax(0,1fr)_300px] lg:h-[calc(100vh-250px)] lg:min-h-[520px] lg:items-stretch">
            <div className="order-1 lg:order-none lg:self-start">
              <SideRail tab={rail} onChange={setRail} />
            </div>

            <div
              data-guide="tape"
              className="order-2 flex min-h-[360px] min-w-0 flex-col sm:min-h-[420px] lg:order-none lg:h-full lg:min-h-0"
            >
              {(searching
                ? isSearching && searchPayload === undefined
                : isLoading) ? (
                <div className="panel h-full space-y-3 rounded-3xl p-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-14 animate-pulse rounded-2xl bg-white/5"
                    />
                  ))}
                </div>
              ) : !searching && isError ? (
                <div className="panel flex h-full flex-col items-center justify-center rounded-3xl p-8 text-center">
                  <p className="text-[var(--ask)]">
                    {(error as Error)?.message || "Failed to load pairs"}
                  </p>
                  <button
                    type="button"
                    onClick={() => refetch()}
                    className="btn-signal mt-4 text-sm"
                  >
                    Retry
                  </button>
                </div>
              ) : pairs.length === 0 ? (
                <div className="panel flex h-full min-h-[280px] flex-col items-center justify-center rounded-3xl p-10 text-center">
                  <BasisLogo size={28} className="mb-4 opacity-80" alt="" />
                  <p className="text-sm font-medium text-white">
                    {searching && searchPayload?.invalidAddress
                      ? isSolana
                        ? "That doesn’t look like a valid mint."
                        : "That doesn’t look like a valid contract."
                      : searching
                        ? isSolana
                          ? "No Solana tokens match this search."
                          : "No Base tokens match this search."
                        : isSolana
                          ? "No Solana tokens match these filters."
                          : "No stock-paired launches match these filters."}
                  </p>
                  <p className="mt-2 max-w-sm text-xs text-[var(--steel)]">
                    {searching && searchPayload?.invalidAddress
                      ? isSolana
                        ? "Paste a full base58 mint (32–44 characters)."
                        : "Paste a full 0x address with 40 hex characters (check for an extra 0)."
                      : searching
                        ? isSolana
                          ? "Try a symbol or paste any Solana mint - we resolve via DexScreener."
                          : "Try a symbol (NOCK, ENERGY…) or paste any Base 0x contract - we resolve via stock-pair index and DexScreener."
                        : isSolana
                          ? "Clear search or lower min volume."
                          : "Clear search, switch stock filter to ALL, or lower min volume."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setDebouncedQuery("");
                      setStock("ALL");
                      setMinVol(0);
                      router.push("/discover");
                    }}
                    className="btn-ghost mt-5 text-xs"
                  >
                    Reset filters
                  </button>
                </div>
              ) : (
                <PairTable
                  pairs={pairs}
                  watchlistHas={has}
                  onToggleWatch={toggle}
                  quickBuyUsd={quickBuy}
                  onQuickBuy={(p) => {
                    router.push(`/token/${p.address}`);
                  }}
                />
              )}
            </div>

            <div className="order-3 flex min-h-[280px] flex-col sm:min-h-[360px] lg:order-none lg:h-full lg:min-h-0">
              {rail === "watch" ? (
                <div className="panel flex h-full min-h-0 flex-col overflow-hidden rounded-3xl p-4">
                  <div className="mb-1 flex shrink-0 items-center gap-2">
                    <Star size={14} className="text-[var(--base-cerulean)]" />
                    <div className="text-sm font-semibold">Watchlist</div>
                  </div>
                  <p className="mb-3 shrink-0 text-[11px] text-[var(--steel)]">
                    Pinned stock pairs
                  </p>
                  <div className="min-h-0 flex-1 space-y-2 overflow-auto scroll-thin">
                    {watchedPairs.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => router.push(`/token/${p.address}`)}
                        className="flex w-full items-center gap-3 rounded-2xl border border-[var(--line)] px-3 py-2.5 text-left text-sm transition hover:border-[var(--base-blue-ui)]/40 hover:bg-white/[0.03]"
                      >
                        <PairAvatar
                          symbol={p.symbol}
                          stockSymbol={p.stockSymbol}
                          imageUrl={p.imageUrl}
                          size="sm"
                        />
                        <span className="min-w-0 flex-1 truncate">
                          <span className="font-semibold">{p.symbol}</span>
                          <span className="text-[var(--steel)]">
                            {" "}
                            /{p.stockSymbol}
                          </span>
                        </span>
                        <span className="mono shrink-0 text-xs text-[var(--fog)]">
                          {formatUsd(p.mcapUsd)}
                        </span>
                      </button>
                    ))}
                    {!watchedPairs.length && (
                      <p className="rounded-2xl border border-dashed border-[var(--line)] px-3 py-6 text-center text-xs text-[var(--steel)]">
                        Star pairs in the table to pin them here.
                      </p>
                    )}
                  </div>
                </div>
              ) : rail === "board" ? (
                <div className="h-full min-h-0">
                  <LeaderMini pairs={pairs} />
                </div>
              ) : rail === "following" ? (
                <div className="panel flex h-full flex-col rounded-3xl p-5">
                  <div className="mb-1 flex items-center gap-2">
                    <Bell size={14} className="text-[var(--amber)]" />
                    <div className="text-sm font-semibold text-white">
                      Basis alerts
                    </div>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--fog)]">
                    Premium/discount alerts fire when a stock-paired coin goes
                    rich or cheap vs its quote stock. Connect a wallet for
                    thresholds on Base.
                  </p>
                  <div className="mt-4 rounded-2xl border border-[var(--line)] bg-black/40 px-3 py-3 mono text-[11px] text-[var(--steel)]">
                    basis &gt; +5% rich · basis &lt; -5% cheap
                  </div>
                </div>
              ) : (
                <LiveFeed pairs={pairs} />
              )}
            </div>
          </div>
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}

function LeaderMini({
  pairs,
}: {
  pairs: {
    symbol: string;
    volume24h: number;
    stockSymbol: string;
    imageUrl?: string;
  }[];
}) {
  const top = [...pairs].sort((a, b) => b.volume24h - a.volume24h).slice(0, 8);
  return (
    <div className="panel flex h-full min-h-0 flex-col overflow-hidden rounded-3xl p-4">
      <div className="mb-1 flex shrink-0 items-center gap-2">
        <Trophy size={14} className="text-[var(--amber)]" />
        <div className="text-sm font-semibold">Volume board</div>
      </div>
      <p className="mb-3 shrink-0 text-[11px] text-[var(--steel)]">Top 24h flow</p>
      <div className="min-h-0 flex-1 space-y-2 overflow-auto scroll-thin">
        {top.map((p, i) => (
          <div
            key={p.symbol + i}
            className="flex items-center gap-3 rounded-2xl border border-transparent px-1 py-1.5 text-sm hover:border-[var(--line)] hover:bg-white/[0.02]"
          >
            <span className="mono w-6 shrink-0 text-[var(--steel)]">
              #{i + 1}
            </span>
            <PairAvatar
              symbol={p.symbol}
              stockSymbol={p.stockSymbol}
              imageUrl={p.imageUrl}
              size="sm"
            />
            <span className="min-w-0 flex-1 truncate font-semibold">
              {p.symbol}
              <span className="text-[var(--steel)]">/{p.stockSymbol}</span>
            </span>
            <span className="mono shrink-0 text-xs text-[var(--fog)]">
              {formatUsd(p.volume24h)}
            </span>
          </div>
        ))}
        {!top.length && (
          <p className="py-6 text-center text-xs text-[var(--steel)]">
            No volume yet.
          </p>
        )}
      </div>
    </div>
  );
}


