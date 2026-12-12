export type O1TokenRow = {
  chain_id: number;
  market: string;
  token: {
    address: string;
    name: string;
    symbol: string;
    decimals: number;
    image_url?: string;
  };
  launch: {
    creator_address: string;
    pool_id: string;
    created_at: string;
    suite?: { id: string; version: string };
    quote: {
      address: string;
      symbol: string;
      decimals: number;
    };
  };
  market_data: {
    price: { quote: number; usd: number };
    market_cap: { quote: number; usd: number };
    liquidity: { quote: number; usd: number };
    activity: {
      "1h"?: { trades: number; volume_usd: number };
      "6h"?: { trades: number; volume_usd: number };
      "24h"?: { trades: number; volume_usd: number };
      lifetime?: { trades: number };
    };
    last_trade_at?: string;
    quote_price?: { usd: number; updated_at?: string };
    data_status?: string;
  };
};

export type BasisPair = {
  id: string;
  address: string;
  name: string;
  symbol: string;
  imageUrl?: string;
  stockSymbol: string;
  stockAddress: string;
  poolId: string;
  createdAt: string;
  priceUsd: number;
  priceInStock: number;
  mcapUsd: number;
  liquidityUsd: number;
  volume1h: number;
  volume6h: number;
  volume24h: number;
  trades24h: number;
  stockPriceUsd: number;
  stockUpdatedAt?: string;
  /** Rough basis: how expensive the meme is relative to stock inventory context */
  basisBps: number;
  tax: boolean;
  lastTradeAt?: string;
  change24hProxy: number;
};

export type TradeEvent = {
  id: string;
  side: "buy" | "sell";
  symbol: string;
  stockSymbol: string;
  amountUsd: number;
  address: string;
  at: string;
};

export type SortKey =
  | "trending"
  | "mcap"
  | "volume"
  | "liquidity"
  | "age"
  | "basis";
