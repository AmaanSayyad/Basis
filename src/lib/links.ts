/** Public GitHub repository for Basis. */
export const GITHUB_REPO_URL = "https://github.com/AmaanSayyad/Basis" as const;

/** Official X (Twitter). */
export const X_URL = "https://x.com/Basisbrown" as const;

/** Official Telegram. */
export const TELEGRAM_URL = "https://t.me/basisbrown" as const;

/** Official Discord. */
export const DISCORD_URL = "https://discord.gg/wSquD4PXVR" as const;

/** Live app. */
export const APP_URL = "https://basis-brown.vercel.app" as const;

/** o1 Launchpad home (stock-paired markets index). */
export const O1_LAUNCHPAD_URL = "https://launch.o1.exchange" as const;

/** DexScreener Base. */
export const DEXSCREENER_BASE_URL = "https://dexscreener.com/base" as const;

/** Basescan home. */
export const BASESCAN_URL = "https://basescan.org" as const;

export function o1TradeUrl(address: string, chainId = 8453): string {
  return `https://launch.o1.exchange/token/${address.toLowerCase()}?chain=${chainId}`;
}
