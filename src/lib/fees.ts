import { BASIS_PROTOCOL_FEE_BPS, BASIS_TREASURY_ADDRESS } from "./constants";

/** Protocol take on notional (basis points). 100 = 1%. */
export const PROTOCOL_FEE_BPS = BASIS_PROTOCOL_FEE_BPS;

/** Basis treasury on Base - receives protocol fees. */
export function getTreasuryAddress(): `0x${string}` | null {
  const fromEnv = process.env.NEXT_PUBLIC_TREASURY_ADDRESS?.trim();
  if (fromEnv && /^0x[a-fA-F0-9]{40}$/.test(fromEnv)) {
    return fromEnv as `0x${string}`;
  }
  if (BASIS_TREASURY_ADDRESS) return BASIS_TREASURY_ADDRESS;
  return null;
}

export function isProtocolFeeEnabled(): boolean {
  return PROTOCOL_FEE_BPS > 0 && getTreasuryAddress() !== null;
}

/** Split a USD (or quote) notional into trader proceeds vs treasury fee. */
export function splitProtocolFee(notional: number): {
  fee: number;
  net: number;
  feeBps: number;
} {
  const feeBps = PROTOCOL_FEE_BPS;
  const fee = (notional * feeBps) / 10_000;
  return { fee, net: notional - fee, feeBps };
}

/** Human label for trade UI / docs. */
export function protocolFeeLabel(): string {
  const pct = PROTOCOL_FEE_BPS / 100;
  return `${pct}% protocol fee → Basis Treasury`;
}
