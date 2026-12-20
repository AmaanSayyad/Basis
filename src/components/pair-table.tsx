"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { BasisPair } from "@/lib/types";
import { cn, formatAge, formatCompact, formatUsd } from "@/lib/utils";
import { BasisMeter } from "./basis-meter";
import { PairChartMini } from "./pair-chart-mini";
import { PairAvatar } from "./pair-avatar";
import { TOKEN_CA } from "@/lib/links";

export function PairTable({
  pairs,
  watchlistHas,
  onToggleWatch,
  quickBuyUsd,
  onQuickBuy,
  className,
}: {
  pairs: BasisPair[];
  watchlistHas: (id: string) => boolean;
  onToggleWatch: (id: string) => void;
  quickBuyUsd: number;
  onQuickBuy: (pair: BasisPair) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "panel flex h-full min-h-0 flex-col overflow-hidden rounded-3xl",
        className,
      )}
    >
      <div className="hidden shrink-0 grid-cols-[minmax(220px,1.4fr)_148px_repeat(5,minmax(90px,1fr))_110px] gap-2 border-b border-[var(--line)] px-4 py-3 text-[10px] uppercase tracking-[0.16em] text-[var(--steel)] lg:grid">
        <div className="flex items-center gap-3">
          <span>Token</span>
          <span className="rounded-full border border-[var(--line)] bg-black px-2 py-0.5 mono text-[var(--base-cerulean)]">
            ${quickBuyUsd}
          </span>
        </div>
        <div>Chart</div>
        <div>Mcap</div>
        <div>24h vol</div>
        <div>Liq</div>
        <div>Stock</div>
        <div>Basis</div>
        <div className="text-right">Age</div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto scroll-thin">
        <AnimatePresence initial={false}>
          {pairs.map((p, idx) => {
            const watched = watchlistHas(p.id);
            const up = p.change24hProxy >= 0;
            return (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.015, 0.3) }}
                className="row-hover border-b border-[var(--line)] px-3 py-3 lg:grid lg:grid-cols-[minmax(220px,1.4fr)_148px_repeat(5,minmax(90px,1fr))_110px] lg:items-center lg:gap-2 lg:px-4"
              >
                <div className="mb-3 flex items-center gap-2.5 sm:gap-3 lg:mb-0">
                  <button
                    type="button"
                    aria-label="Watch"
                    onClick={() => onToggleWatch(p.id)}
                    className={cn(
                      "rounded p-1.5 transition",
                      watched
                        ? "text-[var(--base-cerulean)]"
                        : "text-[var(--steel)] hover:text-white",
                    )}
                  >
                    <Star size={14} fill={watched ? "currentColor" : "none"} />
                  </button>
                  <Link
                    href={`/token/${p.address}`}
                    className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3"
                  >
                    <PairAvatar
                      symbol={p.symbol}
                      stockSymbol={p.stockSymbol}
                      imageUrl={p.imageUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold">{p.symbol}</span>
                        {p.address === TOKEN_CA && (
                          <span className="rounded bg-[rgba(0,82,255,0.16)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--base-cerulean)]">
                            PINNED
                          </span>
                        )}
                        {p.tax && (
                          <span className="rounded bg-[rgba(255,92,122,0.15)] px-1.5 py-0.5 text-[10px] text-[var(--ask)]">
                            TAX
                          </span>
                        )}
                      </div>
                      <div className="truncate text-xs text-[var(--steel)]">
                        {p.name} · {p.stockSymbol}
                      </div>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => onQuickBuy(p)}
                    className="ml-auto shrink-0 rounded-full bg-[var(--base-blue-ui)] px-3 py-2 text-xs font-bold text-white shadow-[0_0_18px_var(--glow)] transition hover:brightness-110"
                  >
                    Buy
                  </button>
                </div>

                <div className="mb-2 hidden lg:mb-0 lg:block">
                  <PairChartMini
                    stockSymbol={p.stockSymbol}
                    tokenAddress={p.address}
                    symbol={p.symbol}
                    seed={p.priceUsd || p.mcapUsd || 1}
                    positive={up}
                  />
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 lg:contents">
                  <Cell
                    label="Mcap"
                    mono
                    className={up ? "text-[var(--bid)]" : "text-[var(--ask)]"}
                  >
                    {formatUsd(p.mcapUsd)}
                  </Cell>
                  <Cell label="Vol" mono>
                    {formatUsd(p.volume24h)}
                  </Cell>
                  <Cell label="Liq" mono>
                    {formatUsd(p.liquidityUsd)}
                  </Cell>
                  <Cell label="Stock" mono>
                    <span className="text-white">{p.stockSymbol}</span>
                    <span className="ml-1 text-[var(--steel)]">
                      {formatUsd(p.stockPriceUsd)}
                    </span>
                  </Cell>
                  <div className="mb-0 lg:mb-0">
                    <div className="mb-1 text-[10px] uppercase tracking-wider text-[var(--steel)] lg:hidden">
                      Basis
                    </div>
                    <BasisMeter
                      bps={p.basisBps}
                      stockSymbol={p.stockSymbol}
                      size="sm"
                    />
                  </div>
                  <div className="flex items-center justify-between lg:justify-end">
                    <span className="text-[10px] uppercase tracking-wider text-[var(--steel)] lg:hidden">
                      Age / tx
                    </span>
                    <div className="text-right mono text-sm text-[var(--fog)]">
                      <div>{formatAge(p.createdAt)}</div>
                      <div className="text-[11px] text-[var(--steel)]">
                        {formatCompact(p.trades24h)} tx
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {!pairs.length && (
          <div className="px-4 py-16 text-center text-sm text-[var(--steel)]">
            No stock-paired launches match these filters.
          </div>
        )}
      </div>
    </div>
  );
}

function Cell({
  label,
  children,
  mono,
  className,
}: {
  label: string;
  children: React.ReactNode;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className="mb-2 flex items-center justify-between lg:mb-0 lg:block">
      <span className="text-[10px] uppercase tracking-wider text-[var(--steel)] lg:hidden">
        {label}
      </span>
      <div className={cn("text-sm", mono && "mono", className)}>{children}</div>
    </div>
  );
}


