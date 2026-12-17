"use client";

import type { BasisPair } from "@/lib/types";
import { formatUsd } from "@/lib/utils";
import { PairAvatar } from "./pair-avatar";

export function TickerTape({ pairs }: { pairs: BasisPair[] }) {
  if (!pairs.length) return null;
  const loop = [...pairs.slice(0, 16), ...pairs.slice(0, 16)];

  return (
    <div className="tape relative overflow-hidden border-b border-[var(--line)]">
      <div className="marquee-track flex w-max gap-8 py-2.5 whitespace-nowrap">
        {loop.map((p, i) => {
          const rich = p.basisBps >= 0;
          return (
            <div
              key={`${p.id}-${i}`}
              className="flex items-center gap-2 text-xs mono"
            >
              <PairAvatar
                symbol={p.symbol}
                stockSymbol={p.stockSymbol}
                imageUrl={p.imageUrl}
                size="sm"
                className="scale-90"
              />
              <span className="font-semibold text-white">{p.symbol}</span>
              <span className="text-[var(--steel)]">/{p.stockSymbol}</span>
              <span className="text-[var(--fog)]">{formatUsd(p.mcapUsd)}</span>
              <span className={rich ? "text-[var(--ask)]" : "text-[var(--bid)]"}>
                {rich ? "+" : ""}
                {(p.basisBps / 100).toFixed(1)}% basis
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
