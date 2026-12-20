import type { BasisPair } from "./types";
import { isEvmAddress, isSolanaAddress } from "./chain-mode";
import { TOKEN_CA } from "./links";

const DS = "https://api.dexscreener.com/latest/dex";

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

function quoteDecimals(symbol: string, chain: "base" | "solana"): number {
  const s = symbol.toUpperCase();
  if (s === "USDC" || s === "USDbC" || s === "USDT" || s === "DAI") return 6;
  if (s === "WETH" || s === "ETH") return 18;
  if (s === "SOL" || s === "WSOL") return 9;
  if (chain === "solana") return 9;
  // Coinbase tokenized stocks on Base typically use 8
  if (/^[A-Z]{1,5}$/.test(s) && !["USD", "EUR"].includes(s)) return 8;
  return 18;
}

function tokenDecimals(chain: "base" | "solana"): number {
  return chain === "solana" ? 9 : 18;
}

function addrKey(address: string, chain: "base" | "solana"): string {
  return chain === "solana" ? address : address.toLowerCase();
}

/** Pick the deepest pool on a given chain (token as base preferred). */
export function pickBestPair(
  pairs: DsPair[],
  chain: "base" | "solana",
  tokenAddress?: string,
): DsPair | null {
  const want = tokenAddress
    ? chain === "solana"
      ? tokenAddress
      : tokenAddress.toLowerCase()
    : undefined;
  const chainOnly = pairs.filter((p) => p.chainId === chain);
  if (!chainOnly.length) return null;

  const scored = chainOnly
    .map((p) => {
      const liq = num(p.liquidity?.usd);
      const baseAddr = addrKey(p.baseToken.address, chain);
      const isBase = !want || baseAddr === want ? 1 : 0;
      const isQuoteStable = /^(USDC|USDbC|USDT|DAI|WETH|ETH|SOL|WSOL)$/i.test(
        p.quoteToken.symbol,
      )
        ? 1
        : 0;
      return { p, score: liq + isBase * 1e12 + isQuoteStable * 1e9 };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.p ?? null;
}

/** @deprecated use pickBestPair(..., "base") */
export function pickBestBasePair(
  pairs: DsPair[],
  tokenAddress?: string,
): DsPair | null {
  return pickBestPair(pairs, "base", tokenAddress);
}

export function dsPairToBasisPair(
  p: DsPair,
  tokenAddress?: string,
): BasisPair {
  const chain: "base" | "solana" = p.chainId === "solana" ? "solana" : "base";
  const want = tokenAddress
    ? chain === "solana"
      ? tokenAddress
      : tokenAddress.toLowerCase()
    : undefined;
  const asBase =
    !want || addrKey(p.baseToken.address, chain) === want
      ? p.baseToken
      : addrKey(p.quoteToken.address, chain) === want
        ? p.quoteToken
        : p.baseToken;
  const asQuote =
    addrKey(asBase.address, chain) === addrKey(p.baseToken.address, chain)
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
  const quoteSym = asQuote.symbol.toUpperCase();

  return {
    id: addrKey(asBase.address, chain),
    address: asBase.address,
    name: asBase.name,
    symbol: asBase.symbol,
    decimals: tokenDecimals(chain),
    imageUrl: p.info?.imageUrl,
    stockSymbol: asQuote.symbol,
    stockAddress: asQuote.address,
    stockDecimals: quoteDecimals(asQuote.symbol, chain),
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
    stockPriceUsd: (() => {
      if (quoteSym.includes("USD")) return 1;
      // Derive quote token USD from pair price / native ratio when available
      const native = num(p.priceNative);
      if (priceUsd > 0 && native > 0) return priceUsd / native;
      return 0;
    })(),
    basisBps: 0,
    tax: false,
    change24hProxy: num(p.priceChange?.h24),
    source: "dexscreener",
    externalUrl: p.url,
    chain,
  };
}

export async function fetchDexScreenerToken(
  address: string,
  chain: "base" | "solana" = "base",
): Promise<BasisPair | null> {
  const addr = address.trim();
  if (chain === "base" && !isEvmAddress(addr)) return null;
  if (chain === "solana" && !isSolanaAddress(addr)) return null;

  try {
    const res = await fetch(`${DS}/tokens/${addr}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 30 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { pairs?: DsPair[] };
    const best = pickBestPair(json.pairs ?? [], chain, addr);
    return best ? dsPairToBasisPair(best, addr) : null;
  } catch {
    return null;
  }
}

/** Trending Solana tokens via DexScreener token-boosts / search fallback. */
export async function fetchSolanaTrending(limit = 25): Promise<BasisPair[]> {
  try {
    // token-boosts/top is chain-agnostic; filter solana after
    const res = await fetch("https://api.dexscreener.com/token-boosts/top/v1", {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const json = (await res.json()) as Array<{
        chainId?: string;
        tokenAddress?: string;
      }>;
      const solMints = (Array.isArray(json) ? json : [])
        .filter((t) => t.chainId === "solana" && t.tokenAddress)
        .map((t) => t.tokenAddress!)
        .slice(0, limit);

      const pairs: BasisPair[] = [];
      for (const mint of solMints) {
        const one = await fetchDexScreenerToken(mint, "solana");
        if (one) pairs.push(one);
        if (pairs.length >= limit) break;
      }
      if (pairs.length) return pinBasisSol(pairs, limit);
    }
  } catch {
    /* fall through */
  }

  return pinBasisSol(await searchDexScreener("SOL", limit, "solana"), limit);
}

/** Keep $BASISSOL at the front of the tape. */
export async function pinBasisSol(
  pairs: BasisPair[],
  limit: number,
): Promise<BasisPair[]> {
  const pinned =
    pairs.find((pair) => pair.address === TOKEN_CA) ??
    (await fetchDexScreenerToken(TOKEN_CA, "solana"));
  const rest = pairs.filter((pair) => pair.address !== TOKEN_CA);
  return (pinned ? [pinned, ...rest] : rest).slice(0, Math.max(limit, 1));
}

/** Deduped tokens from DexScreener search (best pool each) on one chain. */
export async function searchDexScreener(
  q: string,
  limit = 25,
  chain: "base" | "solana" = "base",
): Promise<BasisPair[]> {
  const query = q.trim().slice(0, 64);
  if (!query) return [];

  if (chain === "base" && isEvmAddress(query)) {
    const one = await fetchDexScreenerToken(query, "base");
    return one ? [one] : [];
  }
  if (chain === "solana" && isSolanaAddress(query)) {
    const one = await fetchDexScreenerToken(query, "solana");
    return one ? [one] : [];
  }

  try {
    const res = await fetch(`${DS}/search?q=${encodeURIComponent(query)}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 30 },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { pairs?: DsPair[] };
    const filtered = (json.pairs ?? []).filter((p) => p.chainId === chain);
    const byToken = new Map<string, DsPair>();
    for (const p of filtered) {
      const id = addrKey(p.baseToken.address, chain);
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
