/** Base mainnet chain id used across swaps and wallet guards. */
export const BASE_CHAIN_ID = 8453 as const;

/** Default Discover pair page size (upstream max is 25). */
export const DEFAULT_PAIRS_LIMIT = 25 as const;

/** USDC on Base — common quote for external DexScreener pairs. */
export const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as const;

/** Native ETH — settlement zero address for ETH→stock→token buys. */
export const NATIVE_ETH_ADDRESS =
  "0x0000000000000000000000000000000000000000" as const;

/** Kyber / aggregator sentinel for native ETH on Base. */
export const KYBER_NATIVE_ETH =
  "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE" as const;

/** Wrapped ETH on Base. */
export const BASE_WETH =
  "0x4200000000000000000000000000000000000006" as const;

/** Quote symbols that settle as native ETH in MetaMask (no wrap step). */
export function isEthLikeSymbol(symbol: string): boolean {
  return /^(ETH|WETH)$/i.test(symbol.trim());
}

export function isNativeEthAddress(address: string): boolean {
  const a = address.toLowerCase();
  return (
    a === NATIVE_ETH_ADDRESS.toLowerCase() ||
    a === KYBER_NATIVE_ETH.toLowerCase()
  );
}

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
