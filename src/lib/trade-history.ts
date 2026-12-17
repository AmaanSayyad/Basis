/** Local trade journal per wallet - powers profile PnL / history until indexed. */

import {
  normalizeAddress,
  type ChainMode,
} from "./chain-mode";

export type TradeRecord = {
  id: string;
  /** Stored as `base:0x…` or `solana:Base58…` (legacy: bare lowercase EVM). */
  wallet: string;
  side: "buy" | "sell";
  tokenAddress: string;
  symbol: string;
  name: string;
  imageUrl?: string;
  stockSymbol: string;
  usdNotional: number;
  /** Estimated token amount traded (meme) */
  tokenAmount: number;
  priceUsd: number;
  txHash: string;
  createdAt: string;
  chain?: ChainMode;
};

export type PositionRow = {
  tokenAddress: string;
  symbol: string;
  name: string;
  imageUrl?: string;
  stockSymbol: string;
  /** Remaining token units (buys − sells) */
  amount: number;
  costUsd: number;
  soldUsd: number;
  realizedPnlUsd: number;
  markPriceUsd: number;
  valueUsd: number;
  unrealizedPnlUsd: number;
  trades: number;
  lastAt: string;
};

const KEY = "basis.trades.v1";

export function journalWalletId(
  wallet: string,
  chain: ChainMode = "base",
): string {
  return `${chain}:${normalizeAddress(wallet, chain)}`;
}

function parseJournalWallet(stored: string): {
  chain: ChainMode;
  address: string;
} {
  if (stored.startsWith("solana:")) {
    return { chain: "solana", address: stored.slice("solana:".length) };
  }
  if (stored.startsWith("base:")) {
    return { chain: "base", address: stored.slice("base:".length) };
  }
  // Legacy bare EVM address
  return { chain: "base", address: stored };
}

function walletsMatch(
  stored: string,
  wallet: string,
  chain: ChainMode,
): boolean {
  const target = journalWalletId(wallet, chain);
  if (stored === target) return true;
  if (chain === "base") {
    const legacy = normalizeAddress(wallet, "base");
    return stored.toLowerCase() === legacy || stored === `base:${legacy}`;
  }
  return false;
}

function tokenKey(address: string, chain: ChainMode): string {
  return normalizeAddress(address, chain);
}

function readAll(): TradeRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TradeRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(rows: TradeRecord[]) {
  localStorage.setItem(KEY, JSON.stringify(rows.slice(0, 500)));
}

export function listTrades(
  wallet?: string,
  chain: ChainMode = "base",
): TradeRecord[] {
  const all = readAll();
  if (!wallet) return all;
  return all
    .filter((t) => walletsMatch(t.wallet, wallet, chain))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
}

export function recordTrade(
  input: Omit<TradeRecord, "id" | "createdAt"> & {
    createdAt?: string;
    id?: string;
    chain?: ChainMode;
  },
): TradeRecord {
  const chain = input.chain ?? parseJournalWallet(input.wallet).chain;
  const walletRaw = input.wallet.includes(":")
    ? input.wallet
    : journalWalletId(input.wallet, chain);

  const row: TradeRecord = {
    ...input,
    id:
      input.id ??
      `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    wallet: walletRaw,
    tokenAddress: tokenKey(input.tokenAddress, chain),
    chain,
    createdAt: input.createdAt ?? new Date().toISOString(),
  };
  const all = readAll();
  const dup = all.find(
    (t) =>
      t.txHash &&
      t.txHash === row.txHash &&
      tokenKey(t.tokenAddress, t.chain ?? "base") === row.tokenAddress &&
      t.side === row.side,
  );
  if (dup) {
    const merged: TradeRecord = {
      ...dup,
      ...row,
      usdNotional: Math.max(dup.usdNotional, row.usdNotional),
      tokenAmount: row.tokenAmount || dup.tokenAmount,
      priceUsd: row.priceUsd || dup.priceUsd,
      imageUrl: row.imageUrl || dup.imageUrl,
      stockSymbol:
        row.stockSymbol !== "-" ? row.stockSymbol : dup.stockSymbol,
      name: row.name || dup.name,
      symbol: row.symbol || dup.symbol,
      chain: row.chain || dup.chain,
    };
    const next = all.map((t) => (t.id === dup.id ? merged : t));
    writeAll(next);
    return merged;
  }
  all.unshift(row);
  writeAll(all);
  return row;
}

/** Merge remote fills into the local journal (idempotent). */
export function mergeRemoteTrades(rows: TradeRecord[]): number {
  let added = 0;
  for (const row of rows) {
    const before = readAll().length;
    recordTrade(row);
    if (readAll().length > before) added += 1;
  }
  return added;
}

export function clearTrades(wallet: string, chain: ChainMode = "base") {
  writeAll(
    readAll().filter((t) => !walletsMatch(t.wallet, wallet, chain)),
  );
}

/** Build open positions from fills + live marks. */
export function buildPositions(
  trades: TradeRecord[],
  marks: Record<string, number>,
): PositionRow[] {
  type Acc = {
    tokenAddress: string;
    symbol: string;
    name: string;
    imageUrl?: string;
    stockSymbol: string;
    amount: number;
    costUsd: number;
    soldUsd: number;
    realizedPnlUsd: number;
    trades: number;
    lastAt: string;
  };

  const map = new Map<string, Acc>();

  const chrono = [...trades].sort(
    (a, b) =>
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  for (const t of chrono) {
    const chain = t.chain ?? "base";
    const key = tokenKey(t.tokenAddress, chain);
    let row = map.get(key);
    if (!row) {
      row = {
        tokenAddress: key,
        symbol: t.symbol,
        name: t.name,
        imageUrl: t.imageUrl,
        stockSymbol: t.stockSymbol,
        amount: 0,
        costUsd: 0,
        soldUsd: 0,
        realizedPnlUsd: 0,
        trades: 0,
        lastAt: t.createdAt,
      };
      map.set(key, row);
    }
    row.trades += 1;
    row.lastAt = t.createdAt;
    row.symbol = t.symbol;
    row.name = t.name;
    row.imageUrl = t.imageUrl || row.imageUrl;
    row.stockSymbol = t.stockSymbol;

    if (t.side === "buy") {
      row.amount += t.tokenAmount;
      row.costUsd += t.usdNotional;
    } else {
      const sellAmt = Math.min(t.tokenAmount, row.amount || t.tokenAmount);
      const avgCost =
        row.amount > 0 ? row.costUsd / row.amount : t.priceUsd || 0;
      const costReleased = avgCost * sellAmt;
      row.realizedPnlUsd += t.usdNotional - costReleased;
      row.soldUsd += t.usdNotional;
      row.amount = Math.max(0, row.amount - sellAmt);
      row.costUsd = Math.max(0, row.costUsd - costReleased);
    }
  }

  return [...map.values()]
    .map((r) => {
      const mark =
        marks[r.tokenAddress] ??
        marks[r.tokenAddress.toLowerCase()] ??
        0;
      const valueUsd = r.amount * mark;
      const unrealizedPnlUsd = valueUsd - r.costUsd;
      return {
        ...r,
        markPriceUsd: mark,
        valueUsd,
        unrealizedPnlUsd,
      };
    })
    .sort((a, b) => b.valueUsd - a.valueUsd || b.trades - a.trades);
}

export type PortfolioPoint = { t: number; value: number; pnl: number };

/** Cumulative portfolio equity curve from trade timestamps. */
export function buildPnlSeries(
  trades: TradeRecord[],
  marks: Record<string, number>,
): PortfolioPoint[] {
  if (!trades.length) return [];

  const chrono = [...trades].sort(
    (a, b) =>
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const holdings = new Map<string, number>();
  const cost = new Map<string, number>();
  let realized = 0;
  const points: PortfolioPoint[] = [];

  const snapshot = (ts: number) => {
    let value = 0;
    let holdCost = 0;
    for (const [addr, amt] of holdings) {
      const mark = marks[addr] ?? marks[addr.toLowerCase()] ?? 0;
      value += amt * mark;
      holdCost += cost.get(addr) ?? 0;
    }
    const unrealized = value - holdCost;
    points.push({
      t: ts,
      value: value + Math.max(0, realized),
      pnl: realized + unrealized,
    });
  };

  snapshot(new Date(chrono[0]!.createdAt).getTime() / 1000 - 3600);

  for (const tr of chrono) {
    const chain = tr.chain ?? "base";
    const addr = tokenKey(tr.tokenAddress, chain);
    const amt = holdings.get(addr) ?? 0;
    const c = cost.get(addr) ?? 0;

    if (tr.side === "buy") {
      holdings.set(addr, amt + tr.tokenAmount);
      cost.set(addr, c + tr.usdNotional);
    } else {
      const sellAmt = Math.min(tr.tokenAmount, amt || tr.tokenAmount);
      const avg = amt > 0 ? c / amt : tr.priceUsd;
      const released = avg * sellAmt;
      realized += tr.usdNotional - released;
      holdings.set(addr, Math.max(0, amt - sellAmt));
      cost.set(addr, Math.max(0, c - released));
    }
    snapshot(new Date(tr.createdAt).getTime() / 1000);
  }

  snapshot(Math.floor(Date.now() / 1000));
  return points;
}

export function portfolioStats(positions: PositionRow[], trades: TradeRecord[]) {
  const open = positions.filter((p) => p.amount > 1e-12);
  const valueUsd = open.reduce((s, p) => s + p.valueUsd, 0);
  const costUsd = open.reduce((s, p) => s + p.costUsd, 0);
  const unrealized = open.reduce((s, p) => s + p.unrealizedPnlUsd, 0);
  const realized = positions.reduce((s, p) => s + p.realizedPnlUsd, 0);

  const closedWins = positions.filter((p) => p.realizedPnlUsd > 0).length;
  const closedLoss = positions.filter((p) => p.realizedPnlUsd < 0).length;
  const decided = closedWins + closedLoss;
  const winRate = decided > 0 ? (closedWins / decided) * 100 : null;

  const volume = trades.reduce((s, t) => s + t.usdNotional, 0);
  const buys = trades.filter((t) => t.side === "buy").length;
  const sells = trades.filter((t) => t.side === "sell").length;

  return {
    valueUsd,
    costUsd,
    unrealized,
    realized,
    totalPnl: realized + unrealized,
    winRate,
    volume,
    tradeCount: trades.length,
    buys,
    sells,
    openCount: open.length,
  };
}
