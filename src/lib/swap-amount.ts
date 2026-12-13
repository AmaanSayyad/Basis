import { parseUnits } from "viem";
import type { BasisPair, SwapSide } from "./types";

/** Convert a USD notional into exact-input raw units for o1 swaps. */
export function usdToAmountInRaw(
  pair: BasisPair,
  side: SwapSide,
  usdAmount: number,
): { amountInRaw: string; humanIn: string; humanUnit: string } {
  if (!(usdAmount > 0)) {
    throw new Error("Enter an amount greater than zero");
  }

  if (side === "buy") {
    if (!(pair.stockPriceUsd > 0)) {
      throw new Error(`${pair.stockSymbol} spot price unavailable`);
    }
    const stockAmt = usdAmount / pair.stockPriceUsd;
    const decimals = pair.stockDecimals ?? 8;
    // Cap fractional display so parseUnits doesn't overflow tiny dust
    const fixed = stockAmt.toFixed(Math.min(decimals, 8));
    return {
      amountInRaw: parseUnits(fixed, decimals).toString(),
      humanIn: Number(fixed).toLocaleString(undefined, {
        maximumFractionDigits: 6,
      }),
      humanUnit: pair.stockSymbol,
    };
  }

  if (!(pair.priceUsd > 0)) {
    throw new Error("Mark price unavailable");
  }
  const tokenAmt = usdAmount / pair.priceUsd;
  const decimals = pair.decimals ?? 18;
  const fixed = tokenAmt.toFixed(Math.min(decimals, 8));
  return {
    amountInRaw: parseUnits(fixed, decimals).toString(),
    humanIn: Number(fixed).toLocaleString(undefined, {
      maximumFractionDigits: 4,
    }),
    humanUnit: pair.symbol,
  };
}

export function formatRawAmount(
  raw: string | undefined,
  decimals: number,
  maxFrac = 4,
): string {
  if (!raw) return "—";
  try {
    const n = Number(raw) / 10 ** decimals;
    if (!Number.isFinite(n)) return "—";
    return n.toLocaleString(undefined, { maximumFractionDigits: maxFrac });
  } catch {
    return "—";
  }
}
