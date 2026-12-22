import type { BasisPair, O1TokenRow } from "./types";

const O1_BASE = "https://api.launch.o1.exchange/v1";

type PairsCacheEntry = {
  pairs: BasisPair[];
  nextCursor?: string;
  at: number;
};

const pairsCache = new Map<string, PairsCacheEntry>();
const PAIRS_TTL_MS = 45_000;
const PAIRS_STALE_MS = 10 * 60_000;

export function toBasisPair(row: O1TokenRow): BasisPair {
  const md = row.market_data;
  const vol24 = md.activity?.["24h"]?.volume_usd ?? 0;
  const vol6 = md.activity?.["6h"]?.volume_usd ?? 0;
  const vol1 = md.activity?.["1h"]?.volume_usd ?? 0;
  const changeProxy = vol24 > 0 ? ((vol1 * 24) / vol24 - 1) * 100 : 0;

  const stockUsd = md.quote_price?.usd ?? 0;
  const mcap = md.market_cap?.usd ?? 0;
  const liq = md.liquidity?.usd ?? 0;
  const ratio = liq > 0 ? mcap / liq : 1;
  const basisBps = Math.round((ratio - 2) * 500);

  const quoteDecimals =
    row.launch.quote.decimals ??
    (row.launch.quote.symbol?.toUpperCase() === "USDC" ||
    row.launch.quote.symbol?.toUpperCase() === "USDG"
      ? 6
      : row.market === "rwa"
        ? 8
        : 18);

  return {
    id: row.token.address.toLowerCase(),
    address: row.token.address,
    name: row.token.name,
    symbol: row.token.symbol,
    decimals: row.token.decimals ?? 18,
    imageUrl: row.token.image_url,
    stockSymbol: row.launch.quote.symbol,
    stockAddress: row.launch.quote.address,
    stockDecimals: quoteDecimals,
    market: row.market,
    poolId: row.launch.pool_id,
    createdAt: row.launch.created_at,
    priceUsd: md.price?.usd ?? 0,
    priceInStock: md.price?.quote ?? 0,
    mcapUsd: mcap,
    liquidityUsd: liq,
    volume1h: vol1,
    volume6h: vol6,
    volume24h: vol24,
    trades24h: md.activity?.["24h"]?.trades ?? 0,
    stockPriceUsd: stockUsd,
    stockUpdatedAt: md.quote_price?.updated_at,
    basisBps,
    tax: (row.launch.suite?.id ?? "").includes("tax"),
    lastTradeAt: md.last_trade_at,
    change24hProxy: changeProxy,
  };
}

function o1Headers(): HeadersInit {
  const headers: HeadersInit = { Accept: "application/json" };
  if (process.env.O1_API_KEY) {
    headers["x-api-key"] = process.env.O1_API_KEY;
  }
  return headers;
}

function cacheKey(opts?: { sort?: string; limit?: number; cursor?: string }) {
  return `${opts?.sort ?? "trending"}:${opts?.limit ?? 25}:${opts?.cursor ?? ""}`;
}

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

export async function fetchO1StockPairs(opts?: {
  sort?: string;
  limit?: number;
  cursor?: string;
}): Promise<{ pairs: BasisPair[]; nextCursor?: string }> {
  const key = cacheKey(opts);
  const cached = pairsCache.get(key);
  const now = Date.now();

  if (cached && now - cached.at < PAIRS_TTL_MS) {
    return { pairs: cached.pairs, nextCursor: cached.nextCursor };
  }

  const params = new URLSearchParams({
    chain_id: "8453",
    market: "rwa",
    sort: opts?.sort ?? "trending",
    limit: String(Math.min(opts?.limit ?? 25, 25)),
  });
  if (opts?.cursor) params.set("cursor", opts.cursor);

  let lastStatus = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await sleep(600 * attempt);

    const res = await fetch(`${O1_BASE}/tokens?${params}`, {
      headers: o1Headers(),
      cache: "no-store",
    });
    lastStatus = res.status;

    if (res.status === 429) {
      // Prefer fresh-enough cache over failing the UI
      if (cached && now - cached.at < PAIRS_STALE_MS) {
        return { pairs: cached.pairs, nextCursor: cached.nextCursor };
      }
      continue;
    }

    if (!res.ok) {
      if (cached && now - cached.at < PAIRS_STALE_MS) {
        return { pairs: cached.pairs, nextCursor: cached.nextCursor };
      }
      throw new Error(`o1 API ${res.status}`);
    }

    const json = (await res.json()) as {
      data: O1TokenRow[];
      pagination?: { next_cursor?: string };
    };

    const result = {
      pairs: (json.data ?? []).map(toBasisPair),
      nextCursor: json.pagination?.next_cursor,
    };
    pairsCache.set(key, { ...result, at: Date.now() });
    return result;
  }

  if (cached && now - cached.at < PAIRS_STALE_MS) {
    return { pairs: cached.pairs, nextCursor: cached.nextCursor };
  }
  throw new Error(`o1 API ${lastStatus || 429}`);
}

export type TokenSearchResult = {
  pairs: BasisPair[];
  degraded?: boolean;
  invalidAddress?: boolean;
};

/** Search all Base launches (RWA + standard) by address, name, symbol, etc. */
export async function searchO1Tokens(
  q: string,
  opts?: { market?: "all" | "rwa" | "standard"; limit?: number },
): Promise<BasisPair[]> {
  const { pairs } = await searchO1TokensDetailed(q, opts);
  return pairs;
}

export async function searchO1TokensDetailed(
  q: string,
  opts?: { market?: "all" | "rwa" | "standard"; limit?: number },
): Promise<TokenSearchResult> {
  const query = q.trim();
  if (!query) return { pairs: [] };

  const params = new URLSearchParams({
    chain_id: "8453",
    market: opts?.market ?? "all",
    q: query.slice(0, 128),
    limit: String(Math.min(opts?.limit ?? 25, 25)),
  });

  try {
    const res = await fetch(`${O1_BASE}/tokens/search?${params}`, {
      headers: o1Headers(),
      cache: "no-store",
    });
    if (res.ok) {
      const json = (await res.json()) as { data?: O1TokenRow[] };
      return { pairs: (json.data ?? []).map(toBasisPair) };
    }
    if (res.status === 429 || res.status >= 500) {
      return { pairs: [], degraded: true };
    }
    throw new Error(`o1 search ${res.status}`);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("o1 search")) {
      throw error;
    }
    return { pairs: [], degraded: true };
  }
}

export async function fetchO1Token(
  address: string,
): Promise<BasisPair | null> {
  const res = await fetch(
    `${O1_BASE}/tokens/${encodeURIComponent(address)}?chain_id=8453`,
    { headers: o1Headers(), next: { revalidate: 20 } },
  );

  if (res.ok) {
    const json = (await res.json()) as { data?: O1TokenRow } & O1TokenRow;
    const row = json.data ?? (json as O1TokenRow);
    if (row?.token?.address) return toBasisPair(row);
  }

  const found = await searchO1Tokens(address, { market: "all", limit: 5 });
  const match = found.find(
    (p) => p.address.toLowerCase() === address.toLowerCase(),
  );
  if (match) return match;

  try {
    const { pairs } = await fetchO1StockPairs({ limit: 25 });
    return (
      pairs.find((p) => p.address.toLowerCase() === address.toLowerCase()) ??
      null
    );
  } catch {
    return null;
  }
}

export { o1TradeUrl } from "./links";
