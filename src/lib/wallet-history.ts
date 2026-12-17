import type { TradeRecord } from "./trade-history";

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

/** Pull launch-venue trades for a wallet (needs O1_API_KEY). */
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
      stockSymbol: "-",
      usdNotional: 0,
      tokenAmount,
      priceUsd: 0,
      txHash,
      createdAt: item.timestamp || new Date().toISOString(),
    });
  }

  return rows;
}

/** Server-side: launch-venue activity only (Basescan is fetched in the browser). */
export async function fetchWalletTradeHistory(
  wallet: string,
): Promise<TradeRecord[]> {
  return fetchO1WalletTrades(wallet).catch(() => [] as TradeRecord[]);
}
