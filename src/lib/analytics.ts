/**
 * Product + onchain analytics helpers.
 * Vercel Analytics / Speed Insights: layout components.
 * PostHog: client provider + capture helpers.
 * Dune: default Stocks Maxxing–relevant boards + chart embeds.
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

export type DuneBoard = {
  id: string;
  title: string;
  blurb: string;
  url: string;
};

export type DuneEmbed = {
  title: string;
  src: string;
  tall?: boolean;
};

/** Primary board (overridable via NEXT_PUBLIC_DUNE_DASHBOARD_URL). */
export const DEFAULT_DUNE_DASHBOARD_URL =
  "https://dune.com/stambouli_o1/o1-launchpad-analytics" as const;

/** Stocks Maxxing–relevant public dashboards. */
export const DUNE_BOARDS: DuneBoard[] = [
  {
    id: "o1",
    title: "o1 Launchpad",
    blurb: "Launches, volume, fees, leaderboards — stock-paired markets Basis indexes.",
    url: "https://dune.com/stambouli_o1/o1-launchpad-analytics",
  },
  {
    id: "b20",
    title: "Coinbase B20 stocks",
    blurb: "Tokenized equity TVL / holders on Base (NVDAc, TSLAc, …).",
    url: "https://dune.com/ebisu_finance/coinbase-b20-tokenized-stocks-on-base",
  },
  {
    id: "kyber",
    title: "KyberSwap · Base",
    blurb: "External swap rail volume & traders (Kyber router on Base).",
    url: "https://dune.com/vvic/kyberswap-multi-chain-volume-transaction-activity?blockchain=base&days_back=30",
  },
];

/** Live chart embeds — Kyber Base KPIs + B20 outstanding value. */
export const DEFAULT_DUNE_EMBEDS: DuneEmbed[] = [
  {
    title: "Kyber · Total volume (30d, Base)",
    src: "https://dune.com/embeds/6987226/2099316?blockchain=base&days_back=30",
  },
  {
    title: "Kyber · Total trades (30d, Base)",
    src: "https://dune.com/embeds/6987226/2099317?blockchain=base&days_back=30",
  },
  {
    title: "Kyber · Unique traders (30d, Base)",
    src: "https://dune.com/embeds/6987226/2099319?blockchain=base&days_back=30",
  },
  {
    title: "B20 · Outstanding value by stock",
    src: "https://dune.com/embeds/8386053/2355549",
    tall: true,
  },
  {
    title: "Kyber · Daily volume (USD, Base)",
    src: "https://dune.com/embeds/6987223/2099322?blockchain=base&days_back=30",
    tall: true,
  },
  {
    title: "Kyber · Top pairs by volume (Base)",
    src: "https://dune.com/embeds/6987224/2099326?blockchain=base&days_back=30",
    tall: true,
  },
];

function isDuneHost(hostname: string): boolean {
  return hostname === "dune.com" || hostname.endsWith(".dune.com");
}

export function getDuneDashboardUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_DUNE_DASHBOARD_URL?.trim();
  if (fromEnv) {
    try {
      const u = new URL(fromEnv);
      if (isDuneHost(u.hostname)) return u.toString();
    } catch {
      /* fall through */
    }
  }
  return DEFAULT_DUNE_DASHBOARD_URL;
}

export function toDuneEmbedUrl(url: string): string {
  const u = new URL(url);
  if (!u.searchParams.has("embed")) u.searchParams.set("embed", "true");
  return u.toString();
}

export function getDuneEmbedUrl(): string {
  return toDuneEmbedUrl(getDuneDashboardUrl());
}

export function getDuneBoards(): DuneBoard[] {
  return DUNE_BOARDS;
}

export function getDuneEmbeds(): DuneEmbed[] {
  return DEFAULT_DUNE_EMBEDS;
}

export function isPostHogEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);
}
