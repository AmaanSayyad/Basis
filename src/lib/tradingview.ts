/** Map quote tickers → TradingView symbols (Cash equity). */
const TV_SYMBOL: Record<string, string> = {
  NVDA: "NASDAQ:NVDA",
  AAPL: "NASDAQ:AAPL",
  TSLA: "NASDAQ:TSLA",
  META: "NASDAQ:META",
  AMZN: "NASDAQ:AMZN",
  MSFT: "NASDAQ:MSFT",
  GOOGL: "NASDAQ:GOOGL",
  GOOG: "NASDAQ:GOOG",
  MSTR: "NASDAQ:MSTR",
  COIN: "NASDAQ:COIN",
  AMD: "NASDAQ:AMD",
  INTC: "NASDAQ:INTC",
  NFLX: "NASDAQ:NFLX",
  HOOD: "NASDAQ:HOOD",
  PLTR: "NASDAQ:PLTR",
  ORCL: "NYSE:ORCL",
  CRM: "NYSE:CRM",
  IBM: "NYSE:IBM",
  // Coinbase ANTc = Anthropic (private) - no public TV equity; use AI peer
  ANT: "NASDAQ:MSFT",
};

export function tradingViewSymbol(stockSymbol: string): string {
  const s = stockSymbol.trim().toUpperCase();
  return TV_SYMBOL[s] ?? `NASDAQ:${s}`;
}

/** True when quote maps to a real equity chart (not USDC/ETH/meme quotes). */
export function hasTradingViewEquity(stockSymbol: string): boolean {
  return stockSymbol.trim().toUpperCase() in TV_SYMBOL;
}

export function gmgnChartUrl(
  tokenAddress: string,
  opts?: { interval?: string; chain?: "base" | "solana" },
) {
  const interval = opts?.interval ?? "15";
  const chain = opts?.chain ?? "base";
  const addr = chain === "solana" ? tokenAddress : tokenAddress.toLowerCase();
  const path = chain === "solana" ? "sol" : "base";
  return `https://www.gmgn.cc/kline/${path}/${addr}?theme=dark&interval=${interval}`;
}

export function gmgnTokenUrl(
  tokenAddress: string,
  chain: "base" | "solana" = "base",
) {
  if (chain === "solana") {
    return `https://gmgn.ai/sol/token/${tokenAddress}`;
  }
  return `https://gmgn.ai/base/token/${tokenAddress.toLowerCase()}`;
}

export function gmgnAddressUrl(
  address: string,
  chain: "base" | "solana" = "base",
) {
  if (chain === "solana") {
    return `https://gmgn.ai/sol/address/${address}`;
  }
  return `https://gmgn.ai/base/address/${address.toLowerCase()}`;
}
