"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";
import { EligibilityBanner } from "@/components/eligibility-banner";
import { SiteHeader } from "@/components/site-header";
import { TickerTape } from "@/components/ticker-tape";
import { PairTable } from "@/components/pair-table";
import { LiveFeed } from "@/components/live-feed";
import { SideRail, type RailTab } from "@/components/side-rail";
import { usePairs } from "@/hooks/usePairs";
import { useWatchlist } from "@/hooks/useWatchlist";
import { o1TradeUrl } from "@/lib/links";
import { cn, formatUsd } from "@/lib/utils";

const STOCKS = ["ALL", "NVDA", "ANT", "TSLA", "AAPL", "META", "AMZN", "MSTR"] as const;
const LISTS = ["Trending", "New", "Watchlist"] as const;

export default function DiscoverPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [list, setList] = useState<(typeof LISTS)[number]>("Trending");
  const [stock, setStock] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const initialRail = (searchParams.get("tab") as RailTab) || "feed";
  const [rail, setRail] = useState<RailTab>(
    ["feed", "watch", "board", "following"].includes(initialRail)
      ? initialRail
      : "feed",
  );
  const [quickBuy, setQuickBuy] = useState(50);
  const [minVol, setMinVol] = useState(0);

  const { data, isLoading, isFetching, isError, error, refetch } = usePairs({
    stock: stock === "ALL" ? undefined : stock,
    sort: list === "New" ? "newest" : "trending",
  });
  const { ids, toggle, has } = useWatchlist();

  const pairs = useMemo(() => {
    let rows = data?.pairs ?? [];
    if (list === "Watchlist") {
      rows = rows.filter((p) => ids.includes(p.id));
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      rows = rows.filter(
        (p) =>
          p.symbol.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.stockSymbol.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q),
      );
    }
    if (minVol > 0) rows = rows.filter((p) => p.volume24h >= minVol);
    return rows;
  }, [data?.pairs, list, ids, query, minVol]);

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
        <EligibilityBanner />
        <SiteHeader solid marketOpen={data?.marketOpen} />
        <TickerTape pairs={data?.pairs ?? []} />

        <main className="mx-auto max-w-[1600px] px-3 py-4 sm:px-5">
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-2xl font-bold tracking-tight sm:text-3xl"
              >
                Discover stock pairs
              </motion.h1>
              <p className="mt-1 text-sm text-[var(--fog)]">
                Live o1 launches quoted against Base tokenized stocks — scan basis,
                volume, and flow.
                {isFetching && (
                  <span className="ml-2 mono text-[10px] text-[var(--base-cerulean)]">
                    syncing
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-full border border-[var(--line)] bg-[var(--gray-0)] p-1">
                {LISTS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setList(item)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-semibold transition",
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
                  className="mono w-16 bg-transparent outline-none"
                />
              </label>
            </div>
          </div>

          <div className="mb-4 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute top-1/2 left-3 -translate-y-1/2 text-[var(--steel)]"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search symbol, stock, or contract"
                className="w-full rounded-full border border-[var(--line)] bg-[var(--gray-0)] py-2.5 pr-3 pl-10 text-sm outline-none focus:border-[var(--base-blue-ui)]"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {STOCKS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStock(s)}
                  className="chip mono"
                  data-active={stock === s}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-3 text-xs text-[var(--steel)]">
            <SlidersHorizontal size={14} />
            <span>Min 24h vol</span>
            {[0, 10_000, 50_000, 100_000].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setMinVol(v)}
                className={cn(
                  "rounded-full border px-2.5 py-1 mono",
                  minVol === v
                    ? "border-[var(--base-blue-ui)] text-[var(--base-cerulean)]"
                    : "border-[var(--line)]",
                )}
              >
                {v === 0 ? "Any" : formatUsd(v)}
              </button>
            ))}
            <span className="ml-auto mono">
              {pairs.length} pairs
              {data?.marketOpen === false ? " · after hours risk on" : ""}
            </span>
          </div>

          <div className="grid gap-4 xl:grid-cols-[72px_minmax(0,1fr)_300px]">
            <SideRail tab={rail} onChange={setRail} />

            <div>
              {isLoading ? (
                <div className="panel space-y-3 rounded-3xl p-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-14 animate-pulse rounded-2xl bg-white/5"
                    />
                  ))}
                </div>
              ) : isError ? (
                <div className="panel rounded-3xl p-8 text-center">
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
              ) : (
                <PairTable
                  pairs={pairs}
                  watchlistHas={has}
                  onToggleWatch={toggle}
                  quickBuyUsd={quickBuy}
                  onQuickBuy={(p) => {
                    window.open(o1TradeUrl(p.address), "_blank", "noopener,noreferrer");
                  }}
                />
              )}
            </div>

            <div className="flex min-h-[420px] flex-col gap-4">
              {rail === "watch" ? (
                <div className="panel rounded-3xl p-4">
                  <div className="mb-3 text-sm font-semibold">Watchlist</div>
                  <div className="space-y-2">
                    {watchedPairs.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => router.push(`/token/${p.address}`)}
                        className="flex w-full items-center justify-between rounded-2xl border border-[var(--line)] px-3 py-2 text-left text-sm hover:bg-white/[0.03]"
                      >
                        <span>
                          {p.symbol}
                          <span className="text-[var(--steel)]"> /{p.stockSymbol}</span>
                        </span>
                        <span className="mono text-xs">{formatUsd(p.mcapUsd)}</span>
                      </button>
                    ))}
                    {!watchedPairs.length && (
                      <p className="text-xs text-[var(--steel)]">
                        Star pairs to pin them here.
                      </p>
                    )}
                  </div>
                </div>
              ) : rail === "board" ? (
                <LeaderMini pairs={pairs} />
              ) : rail === "following" ? (
                <div className="panel rounded-3xl p-4 text-sm text-[var(--fog)]">
                  <div className="mb-2 font-semibold text-white">Basis alerts</div>
                  Premium/discount alerts fire when a stock-paired coin goes rich or
                  cheap vs its quote stock. Connect a wallet for thresholds on Base.
                </div>
              ) : (
                <LiveFeed pairs={pairs} />
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function LeaderMini({
  pairs,
}: {
  pairs: { symbol: string; volume24h: number; stockSymbol: string }[];
}) {
  const top = [...pairs].sort((a, b) => b.volume24h - a.volume24h).slice(0, 8);
  return (
    <div className="panel rounded-3xl p-4">
      <div className="mb-3 text-sm font-semibold">Volume board</div>
      <div className="space-y-2">
        {top.map((p, i) => (
          <div
            key={p.symbol + i}
            className="flex items-center justify-between text-sm"
          >
            <span className="mono text-[var(--steel)]">#{i + 1}</span>
            <span className="font-semibold">
              {p.symbol}
              <span className="text-[var(--steel)]">/{p.stockSymbol}</span>
            </span>
            <span className="mono text-xs">{formatUsd(p.volume24h)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
