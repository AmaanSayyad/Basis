import type { TradeRecord } from "./trade-history";

type BasescanTokenTx = {
  hash: string;
  timeStamp: string;
  from: string;
  to: string;
  value: string;
  tokenDecimal: string;
  tokenName: string;
  tokenSymbol: string;
  contractAddress: string;
  tokenID?: string;
};

type O1Activity = {
  kind: string;
  timestamp: string;
  token_address?: string;
  token?: {
    address: string;
    name?: string;
    symbol?: string;
    decimals?: number;
    image_url?: string;
  };
  details?: {
    side?: "buy" | "sell";
    amount?: string;
    amount_raw?: string;
    quote_amount_raw?: string;
  };
  onchain?: { transaction_hash?: string };
};

function o1Headers(): HeadersInit {
  const headers: HeadersInit = { Accept: "application/json" };
  if (process.env.O1_API_KEY) {
    headers["x-api-key"] = process.env.O1_API_KEY;
  }
  return headers;
}

function rawToAmount(raw: string, decimals: number): number {
  try {
    const n = BigInt(raw || "0");
    const base = 10n ** BigInt(Math.max(0, Math.min(decimals, 18)));
    const whole = Number(n / base);
    const frac = Number(n % base) / Number(base);
    return whole + frac;
  } catch {
    return 0;
  }
}

/** Pull o1 launchpad trades for a wallet (needs O1_API_KEY). */
export async function fetchO1WalletTrades(
  wallet: string,
): Promise<TradeRecord[]> {
  if (!process.env.O1_API_KEY) return [];

  const params = new URLSearchParams({
    chain_id: "8453",
    kind: "trade",
    market: "all",
    limit: "50",
  });

  const res = await fetch(
    `https://api.launch.o1.exchange/v1/wallets/${encodeURIComponent(wallet)}/activity?${params}`,
    { headers: o1Headers(), next: { revalidate: 30 } },
  );
  if (!res.ok) return [];

  const json = (await res.json()) as { data?: O1Activity[] };
  const rows: TradeRecord[] = [];

  for (const item of json.data ?? []) {
    if (item.kind !== "trade") continue;
    const side = item.details?.side;
    const tokenAddress = (
      item.token?.address ||
      item.token_address ||
      ""
    ).toLowerCase();
    const txHash = item.onchain?.transaction_hash;
    if (!side || !tokenAddress || !txHash) continue;

    const decimals = item.token?.decimals ?? 18;
    const tokenAmount = item.details?.amount_raw
      ? rawToAmount(item.details.amount_raw, decimals)
      : Number(item.details?.amount || 0);

    rows.push({
      id: `o1-${txHash}`,
      wallet: wallet.toLowerCase(),
      side,
      tokenAddress,
      symbol: item.token?.symbol || "TOKEN",
      name: item.token?.name || item.token?.symbol || "Token",
      imageUrl: item.token?.image_url,
      stockSymbol: "—",
      usdNotional: 0,
      tokenAmount,
      priceUsd: 0,
      txHash,
      createdAt: item.timestamp || new Date().toISOString(),
    });
  }

  return rows;
}

/**
 * Basescan token transfers → approximate buy/sell journal.
 * Works without o1 key; covers custom / non-RWA tokens.
 */
export async function fetchBasescanTokenTrades(
  wallet: string,
): Promise<TradeRecord[]> {
  const w = wallet.toLowerCase();
  const key = process.env.BASESCAN_API_KEY || "";
  const url = new URL("https://api.basescan.org/api");
  url.searchParams.set("module", "account");
  url.searchParams.set("action", "tokentx");
  url.searchParams.set("address", wallet);
  url.searchParams.set("page", "1");
  url.searchParams.set("offset", "80");
  url.searchParams.set("sort", "desc");
  if (key) url.searchParams.set("apikey", key);

  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    next: { revalidate: 45 },
  });
  if (!res.ok) return [];

  const json = (await res.json()) as {
    status?: string;
    result?: BasescanTokenTx[] | string;
  };
  if (!Array.isArray(json.result)) return [];

  const rows: TradeRecord[] = [];
  for (const tx of json.result) {
    const from = tx.from?.toLowerCase();
    const to = tx.to?.toLowerCase();
    const isBuy = to === w;
    const isSell = from === w;
    if (!isBuy && !isSell) continue;
    // skip NFT-looking / empty
    if (!tx.contractAddress || tx.tokenID) continue;

    const decimals = Number(tx.tokenDecimal || 18);
    const tokenAmount = rawToAmount(tx.value || "0", decimals);
    if (tokenAmount <= 0) continue;

    const createdAt = new Date(
      Number(tx.timeStamp) * 1000,
    ).toISOString();

    rows.push({
      id: `scan-${tx.hash}-${tx.contractAddress}-${isBuy ? "in" : "out"}`,
      wallet: w,
      side: isBuy ? "buy" : "sell",
      tokenAddress: tx.contractAddress.toLowerCase(),
      symbol: tx.tokenSymbol || "TOKEN",
      name: tx.tokenName || tx.tokenSymbol || "Token",
      stockSymbol: "—",
      usdNotional: 0,
      tokenAmount,
      priceUsd: 0,
      txHash: tx.hash,
      createdAt,
    });
  }

  return rows;
}

export async function fetchWalletTradeHistory(
  wallet: string,
): Promise<TradeRecord[]> {
  const [o1, scan] = await Promise.all([
    fetchO1WalletTrades(wallet).catch(() => [] as TradeRecord[]),
    fetchBasescanTokenTrades(wallet).catch(() => [] as TradeRecord[]),
  ]);

  // Prefer o1-enriched rows when same tx+token exists
  const map = new Map<string, TradeRecord>();
  for (const t of scan) {
    map.set(`${t.txHash}:${t.tokenAddress}:${t.side}`, t);
  }
  for (const t of o1) {
    map.set(`${t.txHash}:${t.tokenAddress}:${t.side}`, t);
  }
  return [...map.values()].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}
