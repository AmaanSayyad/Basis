import { BASIS_TOKEN_CA } from "./token";

/** Base mainnet chain id used across swaps and wallet guards. */
export const BASE_CHAIN_ID = 8453 as const;

/** Default Discover pair page size (o1 max is 25). */
export const DEFAULT_PAIRS_LIMIT = 25 as const;

/** USDC on Base — common quote for external DexScreener pairs. */
export const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as const;

/** Native ETH — o1 `settlement_token` zero address for ETH→stock→token buys. */
export const NATIVE_ETH_ADDRESS =
  "0x0000000000000000000000000000000000000000" as const;

/** Live BasisBrown project token CA on Base (re-export). */
export const BASIS_TOKEN_ADDRESS = BASIS_TOKEN_CA;

/**
 * Basis protocol fee on executed notional (basis points).
 * 100 bps = 1% — routes to the Basis Treasury on Base.
 */
export const BASIS_PROTOCOL_FEE_BPS = 100 as const;

/**
 * Hardcoded Basis Treasury on Base (optional).
 * Prefer NEXT_PUBLIC_TREASURY_ADDRESS in env; set this once the Safe is live.
 */
export const BASIS_TREASURY_ADDRESS: `0x${string}` | null = null;
