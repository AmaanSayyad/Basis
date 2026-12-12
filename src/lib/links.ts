/** Public GitHub repository for Basis. */
export const GITHUB_REPO_URL = "https://github.com/AmaanSayyad/Basis" as const;

/** Official X (Twitter). */
export const X_URL = "https://x.com/Basisbrown" as const;

/** Official Telegram. */
export const TELEGRAM_URL = "https://t.me/basisbrown" as const;

export function o1TradeUrl(address: string): string {
  return `https://launch.o1.exchange/token/${address}`;
}
