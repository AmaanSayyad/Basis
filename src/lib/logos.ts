/**
 * Real brand logos — CoinGecko / Google. No letter monograms.
 * Stocks: Coinbase tokenized equity marks (local) + Google favicon fallback.
 * Tokens: curated Google/web marks, else feed imageUrl.
 */

const STOCK_DOMAIN: Record<string, string> = {
  NVDA: "nvidia.com",
  AAPL: "apple.com",
  TSLA: "tesla.com",
  META: "meta.com",
  MSFT: "microsoft.com",
  AMZN: "amazon.com",
  GOOGL: "google.com",
  GOOG: "google.com",
  COIN: "coinbase.com",
  ANT: "anthropic.com", // Coinbase ANTc = Anthropic
  MSTR: "strategy.com",
  AMD: "amd.com",
  INTC: "intel.com",
  NFLX: "netflix.com",
  HOOD: "robinhood.com",
  PLTR: "palantir.com",
  ORCL: "oracle.com",
  CRM: "salesforce.com",
  IBM: "ibm.com",
};

const LOCAL_STOCKS = new Set([
  "NVDA",
  "AAPL",
  "TSLA",
  "META",
  "MSFT",
  "AMZN",
  "GOOGL",
  "COIN",
  "ANT",
  "MSTR",
  "AMD",
  "PLTR",
  "NFLX",
  "HOOD",
  "ORCL",
]);

/** Google/web-sourced token marks when o1 image is missing or wrong. */
const TOKEN_LOGO: Record<string, string> = {
  FLOW: "/logos/tokens/flow.jpg",
  OWNFLOW: "/logos/tokens/flow.jpg",
  CRYPTO: "/logos/tokens/crypto.webp",
};

export function googleLogoUrl(domain: string, size = 128): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=${size}`;
}

export function stockDomain(symbol: string): string | undefined {
  return STOCK_DOMAIN[symbol.trim().toUpperCase()];
}

export function stockLogoUrl(symbol: string): string {
  const s = symbol.trim().toUpperCase();
  if (LOCAL_STOCKS.has(s)) return `/logos/stocks/${s}.png`;
  const domain = STOCK_DOMAIN[s];
  if (domain) return googleLogoUrl(domain);
  return googleLogoUrl(`${s.toLowerCase()}.com`);
}

/** Prefer curated Google/web logo, else feed imageUrl. */
export function resolveTokenLogo(
  symbol: string,
  imageUrl?: string,
): string | undefined {
  const curated = TOKEN_LOGO[symbol.trim().toUpperCase()];
  if (curated) return curated;
  return imageUrl || undefined;
}
