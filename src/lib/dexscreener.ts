import type { BasisPair } from "./types";

const DS = "https://api.dexscreener.com/latest/dex";
const ADDR_RE = /^0x[a-fA-F0-9]{40}$/i;

type DsToken = {
  address: string;
  name: string;
  symbol: string;
};

type DsPair = {
  chainId: string;
  dexId?: string;
  url?: string;
  pairAddress: string;
  baseToken: DsToken;
  quoteToken: DsToken;
  priceUsd?: string;
  priceNative?: string;
  fdv?: number;
  marketCap?: number;
  liquidity?: { usd?: number };
  volume?: { h24?: number; h6?: number; h1?: number };
  txns?: {
    h24?: { buys?: number; sells?: number };
  };
  priceChange?: { h24?: number; h1?: number };
  pairCreatedAt?: number;
  info?: { imageUrl?: string };
};

function num(v: unknown): number {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : 0;
  return Number.isFinite(n) ? n : 0;
}

function quoteDecimals(symbol: string): number {
  const s = symbol.toUpperCase();
  if (s === "USDC" || s === "USDbC" || s === "USDT" || s === "DAI") return 6;
  if (s === "WETH" || s === "ETH") return 18;
  // Coinbase tokenized stocks on Base typically use 8
  if (/^[A-Z]{1,5}$/.test(s) && !["USD", "EUR"].includes(s)) return 8;
  return 18;
}

/** Pick the deepest Base pool for a token (token as base preferred). */
export function pickBestBasePair(
  pairs: DsPair[],
  tokenAddress?: string,
): DsPair | null {
  const want = tokenAddress?.toLowerCase();
  const baseOnly = pairs.filter((p) => p.chainId === "base");
  if (!baseOnly.length) return null;

  const scored = baseOnly
    .map((p) => {
      const liq = num(p.liquidity?.usd);
      const isBase =
        !want || p.baseToken.address.toLowerCase() === want ? 1 : 0;
      const isQuoteStable = /^(USDC|USDbC|USDT|DAI|WETH|ETH)$/i.test(
        p.quoteToken.symbol,
      )
        ? 1
        : 0;
      return { p, score: liq + isBase * 1e12 + isQuoteStable * 1e9 };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.p ?? null;
}

export function dsPairToBasisPair(p: DsPair, tokenAddress?: string): BasisPair {
  const want = tokenAddress?.toLowerCase();
  const asBase =
    !want || p.baseToken.address.toLowerCase() === want
      ? p.baseToken
      : p.quoteToken.address.toLowerCase() === want
        ? p.quoteToken
        : p.baseToken;
  const asQuote =
    asBase.address.toLowerCase() === p.baseToken.address.toLowerCase()
      ? p.quoteToken
      : p.baseToken;

  const priceUsd = num(p.priceUsd);
  const vol24 = num(p.volume?.h24);
  const vol6 = num(p.volume?.h6);
  const vol1 = num(p.volume?.h1);
  const buys = p.txns?.h24?.buys ?? 0;
  const sells = p.txns?.h24?.sells ?? 0;
  const created = p.pairCreatedAt
    ? new Date(p.pairCreatedAt).toISOString()
    : new Date().toISOString();

  return {
    id: asBase.address.toLowerCase(),
    address: asBase.address,
    name: asBase.name,
    symbol: asBase.symbol,
    decimals: 18,
    imageUrl: p.info?.imageUrl,
    stockSymbol: asQuote.symbol,
    stockAddress: asQuote.address,
    stockDecimals: quoteDecimals(asQuote.symbol),
    market: "external",
    poolId: p.pairAddress,
    createdAt: created,
    priceUsd,
    priceInStock: priceUsd > 0 && num(p.priceNative) > 0 ? num(p.priceNative) : 0,
    mcapUsd: num(p.marketCap) || num(p.fdv),
    liquidityUsd: num(p.liquidity?.usd),
    volume1h: vol1,
    volume6h: vol6,
    volume24h: vol24,
    trades24h: buys + sells,
    stockPriceUsd: asQuote.symbol.toUpperCase().includes("USD") ? 1 : 0,
    basisBps: 0,
    tax: false,
    change24hProxy: num(p.priceChange?.h24),
    source: "dexscreener",
    externalUrl: p.url,
  };
}

export async function fetchDexScreenerToken(
  address: string,
): Promise<BasisPair | null> {
  if (!ADDR_RE.test(address)) return null;
  try {
    const res = await fetch(`${DS}/tokens/${address}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 30 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { pairs?: DsPair[] };
    const best = pickBestBasePair(json.pairs ?? [], address);
    return best ? dsPairToBasisPair(best, address) : null;
  } catch {
    return null;
  }
}

/** Deduped Base tokens from DexScreener search (best pool each). */
export async function searchDexScreener(
  q: string,
  limit = 25,
): Promise<BasisPair[]> {
  const query = q.trim().slice(0, 64);
  if (!query) return [];

  if (ADDR_RE.test(query)) {
    const one = await fetchDexScreenerToken(query);
    return one ? [one] : [];
  }

  try {
    const res = await fetch(`${DS}/search?q=${encodeURIComponent(query)}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 30 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { pairs?: DsPair[] };
    const base = (json.pairs ?? []).filter((p) => p.chainId === "base");
    const byToken = new Map<string, DsPair>();
    for (const p of base) {
      const id = p.baseToken.address.toLowerCase();
      const prev = byToken.get(id);
      if (!prev || num(p.liquidity?.usd) > num(prev.liquidity?.usd)) {
        byToken.set(id, p);
      }
    }
    return [...byToken.values()]
      .sort((a, b) => num(b.liquidity?.usd) - num(a.liquidity?.usd))
      .slice(0, limit)
      .map((p) => dsPairToBasisPair(p));
  } catch {
    return [];
  }
}
