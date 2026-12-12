import { BASIS_TOKEN, BASIS_TOKEN_CA } from "./token";

/** Public GitHub repository for Basis. */
export const GITHUB_REPO_URL = "https://github.com/AmaanSayyad/Basis" as const;

/** Official X (Twitter). */
export const X_URL = "https://x.com/Basisbrown" as const;

/** Official Telegram. */
export const TELEGRAM_URL = "https://t.me/basisbrown" as const;

/** Live app. */
export const APP_URL = "https://basis-brown.vercel.app" as const;

/** Basescan token page. */
export const BASIS_BASESCAN_URL =
  `https://basescan.org/token/${BASIS_TOKEN_CA}` as const;

/** DexScreener pair (Uniswap v4 · BasisBrown / NVDAc). */
export const BASIS_DEXSCREENER_URL =
  `https://dexscreener.com/base/${BASIS_TOKEN.poolAddress}` as const;

/** o1 Launchpad token page (Base 8453). */
export const BASIS_O1_URL =
  `https://launch.o1.exchange/token/${BASIS_TOKEN_CA.toLowerCase()}?chain=8453` as const;

/** In-app token desk. */
export const BASIS_APP_TOKEN_PATH =
  `/token/${BASIS_TOKEN_CA}` as const;

export function o1TradeUrl(address: string, chainId = 8453): string {
  return `https://launch.o1.exchange/token/${address.toLowerCase()}?chain=${chainId}`;
}
