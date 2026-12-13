"use client";

import { GmgnMini } from "./gmgn-mini";

/** Always the token’s own chart (GMGN) — not the quote equity. */
export function PairChartMini({
  tokenAddress,
  symbol,
  seed = 1,
  positive = true,
  className,
}: {
  stockSymbol?: string;
  tokenAddress: string;
  symbol?: string;
  seed?: number;
  positive?: boolean;
  className?: string;
}) {
  return (
    <GmgnMini
      tokenAddress={tokenAddress}
      symbol={symbol}
      seed={seed}
      positive={positive}
      className={className}
    />
  );
}
