/**
 * Product + onchain analytics helpers.
 * Vercel Analytics / Speed Insights: layout components.
 * PostHog: client provider + capture helpers.
 * Dune: embed URL + optional API for treasury / volume dashboards.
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

export function getDuneDashboardUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_DUNE_DASHBOARD_URL?.trim();
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname !== "dune.com" && !u.hostname.endsWith(".dune.com")) {
      return null;
    }
    return u.toString();
  } catch {
    return null;
  }
}

/** Embeddable Dune URL (adds embed=true when missing). */
export function getDuneEmbedUrl(): string | null {
  const url = getDuneDashboardUrl();
  if (!url) return null;
  const u = new URL(url);
  if (!u.searchParams.has("embed")) u.searchParams.set("embed", "true");
  return u.toString();
}

export function isPostHogEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);
}
