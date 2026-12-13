import type { SwapPrepare, SwapQuote, SwapSide } from "./types";

const O1_BASE = "https://api.launch.o1.exchange/v1";
const FETCH_TIMEOUT_MS = 12_000;

function o1Headers(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (process.env.O1_API_KEY) {
    headers["x-api-key"] = process.env.O1_API_KEY;
  }
  return headers;
}

export class O1ApiError extends Error {
  status: number;
  code?: string;
  detail?: string;
  action?: string;
  retryAfterSec?: number;

  constructor(
    status: number,
    body: {
      code?: string;
      detail?: string;
      title?: string;
      action?: string;
    },
    retryAfterSec?: number,
  ) {
    const friendly =
      status === 429
        ? "o1 rate limit — wait ~30s and retry, or add O1_API_KEY in .env.local (launch.o1.exchange/developers)."
        : body.detail || body.title || `o1 API ${status}`;
    super(friendly);
    this.name = "O1ApiError";
    this.status = status;
    this.code = body.code;
    this.detail = body.detail;
    this.action = body.action;
    this.retryAfterSec = retryAfterSec;
  }
}

function parseRetryAfter(res: Response): number {
  const h = res.headers.get("retry-after");
  if (!h) return 2;
  const n = Number(h);
  if (Number.isFinite(n) && n >= 0) return Math.min(n, 8);
  return 2;
}

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = FETCH_TIMEOUT_MS,
): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } catch (e) {
    if ((e as Error)?.name === "AbortError") {
      throw new O1ApiError(504, {
        detail: "o1 quote timed out. Try again in a few seconds.",
        code: "upstream_timeout",
      });
    }
    throw e;
  } finally {
    clearTimeout(t);
  }
}

async function parseO1<T>(res: Response): Promise<T> {
  const json = (await res.json().catch(() => ({}))) as {
    data?: T;
    code?: string;
    detail?: string;
    title?: string;
    action?: string;
  };
  if (!res.ok) {
    throw new O1ApiError(res.status, json, parseRetryAfter(res));
  }
  if (!json.data) {
    throw new O1ApiError(502, { detail: "Empty o1 response" });
  }
  return json.data;
}

/** One quick retry on 429/5xx — never hang the trade button for minutes. */
async function postO1WithRetry<T>(
  path: string,
  body: unknown,
): Promise<T> {
  let lastErr: O1ApiError | null = null;

  for (let i = 0; i < 2; i++) {
    const res = await fetchWithTimeout(`${O1_BASE}${path}`, {
      method: "POST",
      headers: o1Headers(),
      body: JSON.stringify(body),
      cache: "no-store",
    });

    if (res.status === 429) {
      const waitSec = parseRetryAfter(res);
      const json = (await res.json().catch(() => ({}))) as {
        code?: string;
        detail?: string;
        title?: string;
        action?: string;
      };
      lastErr = new O1ApiError(429, json, waitSec);
      if (i === 0) {
        await sleep(Math.min(waitSec, 3) * 1000);
        continue;
      }
      throw lastErr;
    }

    if (res.status >= 500 && i === 0) {
      lastErr = new O1ApiError(
        res.status,
        (await res.json().catch(() => ({}))) as {
          detail?: string;
          title?: string;
        },
      );
      await sleep(800);
      continue;
    }

    return parseO1<T>(res);
  }

  throw lastErr ?? new O1ApiError(429, { detail: "Rate limited" });
}

export async function quoteO1Swap(input: {
  wallet: string;
  tokenAddress: string;
  side: SwapSide;
  amountInRaw: string;
  slippageBps: number;
  /** Buy payment / sell receipt asset. Zero address = native ETH. */
  settlementToken?: string;
  comment?: string;
}): Promise<SwapQuote> {
  const body: Record<string, unknown> = {
    chain_id: 8453,
    wallet: input.wallet,
    token_address: input.tokenAddress,
    side: input.side,
    amount_in_raw: input.amountInRaw,
    slippage_bps: input.slippageBps,
    comment: input.comment ?? "basis",
  };
  if (input.settlementToken) {
    body.settlement_token = input.settlementToken;
  }
  return postO1WithRetry<SwapQuote>("/swaps/quote", body);
}

export async function prepareO1Swap(input: {
  quoteId: string;
  wallet: string;
  permit2Signature?: string;
  riskAcknowledged?: boolean;
}): Promise<SwapPrepare> {
  const body: Record<string, unknown> = {
    quote_id: input.quoteId,
    wallet: input.wallet,
  };
  if (input.permit2Signature) body.permit2_signature = input.permit2Signature;
  if (input.riskAcknowledged) body.risk_acknowledged = true;

  return postO1WithRetry<SwapPrepare>("/swaps/prepare", body);
}
