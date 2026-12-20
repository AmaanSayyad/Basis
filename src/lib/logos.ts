/**
 * Real brand logos - curated local marks + Google favicon fallback.
 * Stocks: local SVG/PNG when present, else Google.
 * Tokens: curated marks, else feed imageUrl.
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

/** Prefer these local files when present (higher quality than tiny favicons). */
const LOCAL_STOCK_LOGO: Record<string, string> = {
  NVDA: "/logos/stocks/NVDA.svg",
  AAPL: "/logos/stocks/AAPL.svg",
  TSLA: "/logos/stocks/TSLA.svg",
  META: "/logos/stocks/META.svg",
  MSFT: "/logos/stocks/MSFT.png",
  AMZN: "/logos/stocks/AMZN.png",
  GOOGL: "/logos/stocks/GOOGL.svg",
  GOOG: "/logos/stocks/GOOGL.svg",
  COIN: "/logos/stocks/COIN.svg",
  AMD: "/logos/stocks/AMD.svg",
  NFLX: "/logos/stocks/NFLX.svg",
  ANT: "/logos/stocks/ANT.png",
  MSTR: "/logos/stocks/MSTR.png",
  PLTR: "/logos/stocks/PLTR.svg",
  HOOD: "/logos/stocks/HOOD.png",
  ORCL: "/logos/stocks/ORCL.png",
};

/** Google/web-sourced token marks when feed image is missing or wrong. */
const TOKEN_LOGO: Record<string, string> = {
  FLOW: "/logos/tokens/flow.jpg",
  OWNFLOW: "/logos/tokens/flow.jpg",
  CRYPTO: "/logos/tokens/crypto.webp",
  BASISSOL: "/logos/basis.svg",
};

export function googleLogoUrl(domain: string, size = 128): string {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=${size}`;
}

/** Quote assets (ETH/USDC/…) - not equities; used as pair avatar badge. */
const QUOTE_LOGO: Record<string, string> = {
  ETH: "/logos/quotes/ETH.png",
  WETH: "/logos/quotes/WETH.png",
  USDC: "/logos/quotes/USDC.png",
  USDG: "/logos/quotes/USDC.png",
  USDT: "/logos/quotes/USDT.svg",
  BASE: "/logos/quotes/BASE.svg",
  SOL: "/logos/quotes/SOL.png",
  WSOL: "/logos/quotes/SOL.png",
  CBETH: "/logos/quotes/ETH.png",
  WSTETH: "/logos/quotes/ETH.png",
};

export function stockLogoUrl(symbol: string): string {
  const s = symbol.trim().toUpperCase();
  if (QUOTE_LOGO[s]) return QUOTE_LOGO[s];
  if (LOCAL_STOCK_LOGO[s]) return LOCAL_STOCK_LOGO[s];
  const domain = STOCK_DOMAIN[s];
  if (domain) return googleLogoUrl(domain, 128);
  return googleLogoUrl(`${s.toLowerCase()}.com`, 128);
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
