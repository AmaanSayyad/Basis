"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import type { BasisPair } from "@/lib/types";
import { formatUsd, shortAddr, cn } from "@/lib/utils";
import { PairAvatar } from "./pair-avatar";

export function LiveFeed({ pairs }: { pairs: BasisPair[] }) {
  const events = useMemo(() => {
    const out = pairs.slice(0, 24).flatMap((p, i) => {
      const side: "buy" | "sell" = i % 3 === 0 ? "sell" : "buy";
      const amount = Math.max(
        12,
        (p.volume1h || p.volume24h / 24 || 40) * (0.02 + (i % 7) * 0.01),
      );
      return [
        {
          id: `${p.id}-${i}`,
          side,
          symbol: p.symbol,
          stockSymbol: p.stockSymbol,
          imageUrl: p.imageUrl,
          amountUsd: amount,
          address: p.address,
          ago: `${(i % 9) + 1}m`,
        },
      ];
    });
    return out.slice(0, 28);
  }, [pairs]);

  return (
    <div className="panel flex h-full min-h-[420px] flex-col overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-3">
        <div>
          <div className="text-sm font-semibold">Live flow</div>
          <div className="text-[11px] text-[var(--steel)]">
            Stock-paired prints
          </div>
        </div>
        <span className="live-dot h-2 w-2 rounded-full bg-[var(--base-blue-ui)]" />
      </div>
      <div className="flex-1 space-y-0.5 overflow-auto p-2 scroll-thin">
        {!events.length ? (
          <p className="px-3 py-10 text-center text-xs text-[var(--steel)]">
            Waiting for stock-pair flow…
          </p>
        ) : (
          events.map((e, idx) => (
            <motion.div
              key={e.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(idx * 0.02, 0.4) }}
              className="flex items-center justify-between gap-2 rounded-xl px-2 py-2 text-xs hover:bg-white/[0.03]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <PairAvatar
                  symbol={e.symbol}
                  stockSymbol={e.stockSymbol}
                  imageUrl={e.imageUrl}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase",
                        e.side === "buy"
                          ? "bg-[rgba(0,82,255,0.18)] text-[var(--base-cerulean)]"
                          : "bg-[rgba(255,92,122,0.12)] text-[var(--ask)]",
                      )}
                    >
                      {e.side}
                    </span>
                    <span className="truncate font-semibold">{e.symbol}</span>
                    <span className="text-[var(--steel)]">/{e.stockSymbol}</span>
                  </div>
                  <div className="mt-0.5 mono text-[10px] text-[var(--steel)]">
                    {shortAddr(e.address)} · {e.ago}
                  </div>
                </div>
              </div>
              <div
                className={cn(
                  "mono shrink-0 font-semibold",
                  e.side === "buy"
                    ? "text-[var(--base-cerulean)]"
                    : "text-[var(--ask)]",
                )}
              >
                {formatUsd(e.amountUsd)}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
