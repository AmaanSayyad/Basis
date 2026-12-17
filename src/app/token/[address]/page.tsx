"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { motion } from "framer-motion";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PairAvatar } from "@/components/pair-avatar";
import { TradingViewChart } from "@/components/tradingview-chart";
import { GmgnChart } from "@/components/gmgn-chart";
import { TradePanel } from "@/components/trade-panel";
import { BasisMeter } from "@/components/basis-meter";
import { usePair } from "@/hooks/usePairs";
import { useWatchlist } from "@/hooks/useWatchlist";
import {
  gmgnTokenUrl,
  hasTradingViewEquity,
  tradingViewSymbol,
} from "@/lib/tradingview";
import { isSolanaAddress } from "@/lib/chain-mode";
import { cn, formatAge, formatUsd, isUsMarketOpen, shortAddr } from "@/lib/utils";

export default function TokenPage({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = use(params);
  const solHint = isSolanaAddress(address);
  const { data: pair, isLoading, error } = usePair(
    address,
    solHint ? "solana" : undefined,
  );
  const { has, toggle } = useWatchlist();
  const marketOpen = isUsMarketOpen();
  const solanaPair =
    pair?.chain === "solana" || solHint || isSolanaAddress(pair?.address ?? "");
  /** Equity TV is reference-only; hide on Solana desk. */
  const showEquityRef =
    pair && !solanaPair ? hasTradingViewEquity(pair.stockSymbol) : false;

  return (
    <div className="relative min-h-screen bg-black">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 overflow-hidden opacity-30">
        <img src="/brand/wave.svg" alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black" />
      </div>

      <div className="relative z-[1]">
        <SiteHeader solid marketOpen={marketOpen} />

        <main className="mx-auto max-w-[1600px] px-3 py-4 sm:px-5 sm:py-5">
          <Link
            href="/discover"
            className="mb-3 inline-flex items-center gap-2 text-sm text-[var(--steel)] hover:text-white sm:mb-4"
          >
            <ArrowLeft size={14} /> Back to discover
          </Link>

          {isLoading && (
            <div className="panel h-96 animate-pulse rounded-3xl bg-white/5" />
          )}

          {error && (
            <div className="panel rounded-3xl p-8 text-center text-[var(--ask)]">
              {solHint
                ? "Couldn’t load this mint on Solana - no Solana liquidity found."
                : "Couldn’t load this token on Base - no Base liquidity found for that contract."}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={`https://dexscreener.com/search?q=${encodeURIComponent(address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--base-cerulean)] underline"
                >
                  Search on DexScreener
                </a>
                <a
                  href={`https://dexscreener.com/${solHint ? "solana" : "base"}/${address}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--steel)] underline"
                >
                  {solHint ? "Solana page" : "Base page"}
                </a>
                <Link href="/discover" className="text-[var(--steel)] underline">
                  Back to discover
                </Link>
              </div>
            </div>
          )}

          {pair && (
            <div className="space-y-4">
              {/* Unified top bar */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="panel flex flex-col gap-4 rounded-3xl px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <PairAvatar
                    symbol={pair.symbol}
                    stockSymbol={pair.stockSymbol}
                    imageUrl={pair.imageUrl}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                        {pair.symbol}
                      </h1>
                      <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-xs text-[var(--steel)]">
                        /{pair.stockSymbol}
                      </span>
                      {pair.tax && (
                        <span className="rounded bg-[rgba(255,92,122,0.15)] px-2 py-0.5 text-[10px] font-bold text-[var(--ask)]">
                          TAX
                        </span>
                      )}
                      <BasisBadge bps={pair.basisBps} />
                    </div>
                    <p className="mt-0.5 truncate text-sm text-[var(--fog)]">
                      {pair.name}
                      <span className="mono text-[var(--steel)]">
                        {" "}
                        · {shortAddr(pair.address)} · {formatAge(pair.createdAt)}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggle(pair.id)}
                    className={cn(
                      "ml-auto shrink-0 rounded-full border border-[var(--line)] p-2.5 lg:hidden",
                      has(pair.id)
                        ? "text-[var(--base-cerulean)]"
                        : "text-[var(--steel)]",
                    )}
                  >
                    <Star size={16} fill={has(pair.id) ? "currentColor" : "none"} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-[var(--line)] pt-3 sm:flex sm:flex-wrap sm:items-end sm:gap-x-6 sm:gap-y-3 lg:border-0 lg:pt-0">
                  <PriceBlock label="Mark" value={formatUsd(pair.priceUsd)} large />
                  <PriceBlock
                    label={`${pair.stockSymbol} spot`}
                    value={
                      pair.stockPriceUsd > 0
                        ? formatUsd(pair.stockPriceUsd)
                        : "-"
                    }
                  />
                  <PriceBlock label="Mcap" value={formatUsd(pair.mcapUsd)} />
                  <PriceBlock label="Liq" value={formatUsd(pair.liquidityUsd)} />
                  <PriceBlock label="24h vol" value={formatUsd(pair.volume24h)} />
                  <button
                    type="button"
                    onClick={() => toggle(pair.id)}
                    className={cn(
                      "mb-0.5 hidden rounded-full border border-[var(--line)] p-2.5 lg:inline-flex",
                      has(pair.id)
                        ? "text-[var(--base-cerulean)]"
                        : "text-[var(--steel)] hover:text-white",
                    )}
                  >
                    <Star size={16} fill={has(pair.id) ? "currentColor" : "none"} />
                  </button>
                </div>
              </motion.div>

              {/* Chart + trade - matched height composition */}
              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="flex min-h-0 flex-col gap-3">
                  <div className="panel flex min-h-0 flex-col overflow-hidden rounded-3xl">
                    <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5">
                      <span className="text-xs text-[var(--steel)]">
                        {pair.symbol} · GMGN
                      </span>
                      <a
                        href={gmgnTokenUrl(
                          pair.address,
                          solanaPair ? "solana" : "base",
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="mono text-[10px] text-[var(--base-cerulean)] hover:underline"
                      >
                        Open GMGN
                      </a>
                    </div>
                    <div className="p-2 sm:p-3">
                      <GmgnChart
                        tokenAddress={pair.address}
                        symbol={pair.symbol}
                        height={520}
                        className="!rounded-2xl"
                        chain={solanaPair ? "solana" : "base"}
                      />
                    </div>
                  </div>

                  {showEquityRef ? (
                    <div className="panel overflow-hidden rounded-3xl">
                      <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5">
                        <span className="text-xs text-[var(--steel)]">
                          {pair.stockSymbol} cash equity · TradingView (reference)
                        </span>
                        <a
                          href={`https://www.tradingview.com/chart/?symbol=${encodeURIComponent(tradingViewSymbol(pair.stockSymbol))}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mono text-[10px] text-[var(--base-cerulean)] hover:underline"
                        >
                          Full chart
                        </a>
                      </div>
                      <div className="p-2 sm:p-3">
                        <TradingViewChart
                          stockSymbol={pair.stockSymbol}
                          height={220}
                          className="!rounded-2xl"
                        />
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="lg:sticky lg:top-20">
                  <TradePanel pair={pair} />
                </div>
              </div>

              {/* Full-width basis strip (stock launches) or market facts (external) */}
              {pair.source === "dexscreener" || pair.market === "external" ? (
                <div className="panel rounded-3xl p-5">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <Fact label="Quote" value={pair.stockSymbol} hint="Pool quote" />
                    <Fact
                      label="Chain"
                      value={solanaPair ? "Solana" : "Base"}
                      hint={solanaPair ? "Mainnet" : "Mainnet 8453"}
                    />
                    <Fact
                      label="24h Δ"
                      value={`${pair.change24hProxy >= 0 ? "+" : ""}${pair.change24hProxy.toFixed(1)}%`}
                      hint="DexScreener"
                      tone={pair.change24hProxy >= 0 ? "ok" : "warn"}
                    />
                    <Fact
                      label="Source"
                      value={solanaPair ? "Jupiter" : "DEX"}
                      hint={
                        solanaPair
                          ? "Solana DexScreener pair"
                          : "External Base pair"
                      }
                    />
                  </div>
                  {pair.externalUrl && (
                    <a
                      href={pair.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-block text-xs text-[var(--base-cerulean)] hover:underline"
                    >
                      Open pair on DexScreener →
                    </a>
                  )}
                </div>
              ) : (
                <div className="panel overflow-hidden rounded-3xl">
                  <div className="grid gap-0 lg:grid-cols-[1.1fr_1fr]">
                    <div className="space-y-4 border-b border-[var(--line)] p-5 lg:border-b-0 lg:border-r">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="text-sm font-semibold text-white">
                            Basis vs {pair.stockSymbol}
                          </h2>
                          <p className="mt-0.5 text-[11px] text-[var(--steel)]">
                            Premium / discount vs cash equity reference
                          </p>
                        </div>
                        <BasisBadge bps={pair.basisBps} />
                      </div>
                      <BasisMeter
                        bps={pair.basisBps}
                        stockSymbol={pair.stockSymbol}
                        size="lg"
                        showScale
                      />
                    </div>

                    <div className="flex flex-col justify-center gap-3 p-5">
                      <div className="grid grid-cols-3 gap-2">
                        <Fact
                          label="Quote"
                          value={pair.stockSymbol}
                          hint="Spend to buy"
                        />
                        <Fact label="Chain" value="Base" hint="Mainnet 8453" />
                        <Fact
                          label="Session"
                          value={marketOpen ? "Open" : "AH"}
                          hint={marketOpen ? "Live ref" : "Stale risk"}
                          tone={marketOpen ? "ok" : "warn"}
                        />
                      </div>
                      {!marketOpen && (
                        <div className="flex items-start gap-2 rounded-xl border border-[rgba(255,186,73,0.25)] bg-[rgba(255,186,73,0.08)] px-3 py-2.5">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--amber)]" />
                          <p className="text-[11px] leading-relaxed text-[var(--amber)]">
                            Cash market closed - overnight gaps can move the basis
                            fast.
                          </p>
                        </div>
                      )}
                      <p className="text-[11px] leading-relaxed text-[var(--fog)]">
                        Pool is quoted in {pair.stockSymbol}. Buys spend the stock
                        token; sells return it.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}

function PriceBlock({
  label,
  value,
  large,
}: {
  label: string;
  value: string;
  large?: boolean;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.12em] text-[var(--steel)]">
        {label}
      </div>
      <div
        className={cn(
          "mono font-semibold tracking-tight text-white",
          large ? "text-xl sm:text-2xl" : "text-sm",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function BasisBadge({ bps }: { bps: number }) {
  const pct = bps / 100;
  const rich = bps > 25;
  const cheap = bps < -25;
  const label = rich ? "RICH" : cheap ? "CHEAP" : "FAIR";
  return (
    <div
      className={cn(
        "rounded-full border px-2.5 py-1 mono text-[11px] font-semibold tabular-nums",
        rich &&
          "border-[rgba(255,92,122,0.35)] bg-[rgba(255,92,122,0.1)] text-[var(--ask)]",
        cheap &&
          "border-[rgba(61,255,154,0.35)] bg-[rgba(61,255,154,0.1)] text-[var(--bid)]",
        !rich &&
          !cheap &&
          "border-[rgba(60,138,255,0.35)] bg-[rgba(60,138,255,0.1)] text-[var(--base-cerulean)]",
      )}
    >
      {pct >= 0 ? "+" : ""}
      {pct.toFixed(1)}% · {label}
    </div>
  );
}

function Fact({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint: string;
  tone?: "default" | "ok" | "warn";
}) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-black/40 px-2.5 py-2.5">
      <div className="text-[9px] uppercase tracking-[0.12em] text-[var(--steel)]">
        {label}
      </div>
      <div
        className={cn(
          "mt-0.5 text-sm font-semibold",
          tone === "warn" && "text-[var(--amber)]",
          tone === "ok" && "text-[var(--bid)]",
          tone === "default" && "text-white",
        )}
      >
        {value}
      </div>
      <div className="mt-0.5 text-[10px] text-[var(--fog)]">{hint}</div>
    </div>
  );
}
