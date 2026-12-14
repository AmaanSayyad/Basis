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

const SKIP = new Set([
  "usdc",
  "usdt",
  "dai",
  "weth",
  "cbeth",
  "wsteth",
  "usdg",
  "eurc",
]);

function rawToAmount(raw: string, decimals: number): number {
  try {
    const n = BigInt(raw || "0");
    const base = 10n ** BigInt(Math.max(0, Math.min(decimals, 18)));
    return Number(n / base) + Number(n % base) / Number(base);
  } catch {
    return 0;
  }
}

/** Browser-side Basescan pull (avoids datacenter Cloudflare blocks). */
export async function fetchBasescanTradesClient(
  wallet: string,
): Promise<TradeRecord[]> {
  const w = wallet.toLowerCase();
  const url = new URL("https://api.basescan.org/api");
  url.searchParams.set("module", "account");
  url.searchParams.set("action", "tokentx");
  url.searchParams.set("address", wallet);
  url.searchParams.set("page", "1");
  url.searchParams.set("offset", "100");
  url.searchParams.set("sort", "desc");

  const res = await fetch(url.toString());
  if (!res.ok) return [];

  const json = (await res.json()) as {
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
    if (!tx.contractAddress || tx.tokenID) continue;

    const sym = (tx.tokenSymbol || "").toLowerCase();
    if (SKIP.has(sym)) continue;

    const decimals = Number(tx.tokenDecimal || 18);
    const tokenAmount = rawToAmount(tx.value || "0", decimals);
    if (tokenAmount <= 0) continue;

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
      createdAt: new Date(Number(tx.timeStamp) * 1000).toISOString(),
    });
  }
  return rows;
}
