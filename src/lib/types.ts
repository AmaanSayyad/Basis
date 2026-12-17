export type O1TokenRow = {
  chain_id: number;
  market: "standard" | "rwa" | string;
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
  decimals: number;
  imageUrl?: string;
  /** Quote asset ticker (stock for RWA, or USDC/ETH/etc for standard) */
  stockSymbol: string;
  stockAddress: string;
  stockDecimals: number;
  market?: "standard" | "rwa" | string;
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
  /** Stock-paired launch vs DexScreener / other Base token */
  source?: "o1" | "dexscreener";
  externalUrl?: string;
  /** Chain desk this pair belongs to */
  chain?: "base" | "solana";
};

export type SwapSide = "buy" | "sell";

export type PlanIssue = {
  code: string;
  severity: "blocking" | "action_required" | "warning";
  detail?: string;
  asset?: string;
  spender?: string;
  actual_raw?: string;
  required_raw?: string;
  remediation_step_id?: string;
};

export type TxRequest = {
  chain_id: number;
  from: string;
  to: string;
  data: `0x${string}`;
  value: string;
};

export type TypedDataStep = {
  id: string;
  kind: "typed_data";
  label: string;
  depends_on: string[];
  typed_data: {
    domain: Record<string, unknown>;
    types: Record<string, Array<{ name: string; type: string }>>;
    primaryType: string;
    message: Record<string, unknown>;
  };
};

export type TransactionStep = {
  id: string;
  kind: "transaction";
  label: string;
  depends_on: string[];
  transaction: TxRequest;
};

export type SwapStep = TransactionStep | TypedDataStep;

export type SwapQuote = {
  quote_id: string;
  prepared_at: string;
  expires_at: string;
  chain_id: number;
  input_currency: string;
  output_currency: string;
  amount_in_raw: string;
  expected_out_raw: string;
  minimum_out_raw: string;
  quote_gas?: string;
  review: {
    side: SwapSide;
    token_address: string;
    slippage_bps: number;
    quote_quality?: { state: string; reasons?: string[] };
  };
  issues: PlanIssue[];
  steps: SwapStep[];
};

export type SwapPrepare = {
  chain_id: number;
  actor: string;
  expires_at: string;
  refreshed_expected_out_raw?: string;
  minimum_out_raw: string;
  issues: PlanIssue[];
  steps: SwapStep[];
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
