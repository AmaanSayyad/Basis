import { formatUnits, parseUnits } from "viem";
import type { BasisPair, SwapSide } from "./types";

/** Convert a USD notional into SOL lamports for Jupiter buys. */
export function usdToSolAmountInRaw(
  usdAmount: number,
  solPriceUsd: number,
): { amountInRaw: string; humanIn: string; humanUnit: string } {
  if (!(usdAmount > 0)) {
    throw new Error("Enter an amount greater than zero");
  }
  if (!(solPriceUsd > 0)) {
    throw new Error("SOL price unavailable");
  }
  const solAmt = usdAmount / solPriceUsd;
  const fixed = solAmt.toFixed(9);
  return {
    amountInRaw: parseUnits(fixed, 9).toString(),
    humanIn: Number(fixed).toLocaleString(undefined, {
      maximumFractionDigits: 6,
    }),
    humanUnit: "SOL",
  };
}

/** Convert a USD notional into native ETH wei for settlement buys. */
export function usdToEthAmountInRaw(
  usdAmount: number,
  ethPriceUsd: number,
): { amountInRaw: string; humanIn: string; humanUnit: string } {
  if (!(usdAmount > 0)) {
    throw new Error("Enter an amount greater than zero");
  }
  if (!(ethPriceUsd > 0)) {
    throw new Error("ETH price unavailable");
  }
  const ethAmt = usdAmount / ethPriceUsd;
  const fixed = ethAmt.toFixed(8);
  return {
    amountInRaw: parseUnits(fixed, 18).toString(),
    humanIn: Number(fixed).toLocaleString(undefined, {
      maximumFractionDigits: 6,
    }),
    humanUnit: "ETH",
  };
}

/** Convert a USD notional into exact-input raw units for stock-pair swaps. */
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

/**
 * Sell/buy from wallet balance by %.
 * Max (100%) auto-haircuts to 99.5% so quote never exceeds on-chain balance.
 */
export function pctOfBalanceToRaw(
  balanceRaw: bigint,
  pct: number,
  decimals: number,
  humanUnit: string,
): { amountInRaw: string; humanIn: string; humanUnit: string; effectivePct: number } {
  if (balanceRaw <= 0n) {
    throw new Error("No balance to trade");
  }
  let bps = Math.round(Math.min(100, Math.max(0, pct)) * 100);
  // Full bag → leave a small buffer (rounding / tax / permit dust)
  if (bps >= 10_000) bps = 9_950;
  const amount = (balanceRaw * BigInt(bps)) / 10_000n;
  if (amount <= 0n) {
    throw new Error("Amount too small");
  }
  const human = Number(formatUnits(amount, decimals));
  return {
    amountInRaw: amount.toString(),
    humanIn: human.toLocaleString(undefined, {
      maximumFractionDigits: Math.min(6, decimals),
    }),
    humanUnit,
    effectivePct: bps / 100,
  };
}

export function formatRawAmount(
  raw: string | undefined,
  decimals: number,
  maxFrac = 4,
): string {
  if (!raw) return "-";
  try {
    const n = Number(raw) / 10 ** decimals;
    if (!Number.isFinite(n)) return "-";
    return n.toLocaleString(undefined, { maximumFractionDigits: maxFrac });
  } catch {
    return "-";
  }
}
