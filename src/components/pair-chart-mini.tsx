"use client";

import { hasTradingViewEquity } from "@/lib/tradingview";
import { GmgnMini } from "./gmgn-mini";
import { TradingViewMini } from "./tradingview-mini";

/** Equity quote → TradingView; otherwise GMGN token chart. */
export function PairChartMini({
  stockSymbol,
  tokenAddress,
  symbol,
  seed = 1,
  positive = true,
  className,
}: {
  stockSymbol: string;
  tokenAddress: string;
  symbol?: string;
  seed?: number;
  positive?: boolean;
  className?: string;
}) {
  if (hasTradingViewEquity(stockSymbol)) {
    return (
      <TradingViewMini
        stockSymbol={stockSymbol}
        seed={seed}
        positive={positive}
        className={className}
      />
    );
  }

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
