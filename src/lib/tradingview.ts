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
  // Coinbase ANTc = Anthropic (private) — no public TV equity; use AI peer
  ANT: "NASDAQ:MSFT",
};

export function tradingViewSymbol(stockSymbol: string): string {
  const s = stockSymbol.trim().toUpperCase();
  return TV_SYMBOL[s] ?? `NASDAQ:${s}`;
}
