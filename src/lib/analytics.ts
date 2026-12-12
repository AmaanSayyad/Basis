/**
 * Product event names for Vercel / PostHog track helpers.
 * The /analytics page and Dune embeds were removed from the site.
 */

export type AnalyticsEvent =
  | "discover_open"
  | "token_open"
  | "trade_quote"
  | "trade_confirm"
  | "trade_success"
  | "trade_fail"
  | "wallet_connect"
  | "profile_sync"
  | "watchlist_add";

export function isPostHogEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);
}
