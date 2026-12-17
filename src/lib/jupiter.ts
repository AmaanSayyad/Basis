/** Jupiter Swap API (Solana mainnet) - quote + swap transaction. */

import { SOLANA_NATIVE_MINT } from "./chain-mode";

const JUP = "https://lite-api.jup.ag/swap/v1";

export type JupiterQuote = {
  inputMint: string;
  outputMint: string;
  inAmount: string;
  outAmount: string;
  otherAmountThreshold: string;
  slippageBps: number;
  routePlan?: unknown[];
  /** Raw quote response for /swap */
  raw: Record<string, unknown>;
};

export type JupiterSwapTx = {
  swapTransaction: string;
  lastValidBlockHeight?: number;
};

export async function quoteJupiterSwap(input: {
  inputMint: string;
  outputMint: string;
  amount: string;
  slippageBps: number;
}): Promise<JupiterQuote> {
  const { inputMint, outputMint, amount, slippageBps } = input;
  if (!amount || BigInt(amount) <= 0n) {
    throw new Error("Amount must be greater than zero");
  }

  const params = new URLSearchParams({
    inputMint,
    outputMint,
    amount,
    slippageBps: String(Math.max(1, Math.min(slippageBps, 5000))),
  });

  const res = await fetch(`${JUP}/quote?${params}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `Jupiter quote failed (${res.status}) ${text.slice(0, 160)}`,
    );
  }

  const json = (await res.json()) as Record<string, unknown> & {
    inputMint?: string;
    outputMint?: string;
    inAmount?: string;
    outAmount?: string;
    otherAmountThreshold?: string;
    slippageBps?: number;
    error?: string;
  };

  if (json.error || !json.outAmount) {
    throw new Error(
      typeof json.error === "string"
        ? json.error
        : "No Jupiter route found on Solana",
    );
  }

  return {
    inputMint: String(json.inputMint ?? inputMint),
    outputMint: String(json.outputMint ?? outputMint),
    inAmount: String(json.inAmount ?? amount),
    outAmount: String(json.outAmount),
    otherAmountThreshold: String(json.otherAmountThreshold ?? json.outAmount),
    slippageBps: Number(json.slippageBps ?? slippageBps),
    raw: json,
  };
}

export async function buildJupiterSwap(input: {
  quote: JupiterQuote;
  userPublicKey: string;
  wrapAndUnwrapSol?: boolean;
}): Promise<JupiterSwapTx> {
  const res = await fetch(`${JUP}/swap`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      quoteResponse: input.quote.raw,
      userPublicKey: input.userPublicKey,
      wrapAndUnwrapSol: input.wrapAndUnwrapSol ?? true,
      dynamicComputeUnitLimit: true,
      prioritizationFeeLamports: "auto",
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `Jupiter swap build failed (${res.status}) ${text.slice(0, 160)}`,
    );
  }

  const json = (await res.json()) as {
    swapTransaction?: string;
    lastValidBlockHeight?: number;
    error?: string;
  };

  if (!json.swapTransaction) {
    throw new Error(json.error || "Jupiter did not return a swap transaction");
  }

  return {
    swapTransaction: json.swapTransaction,
    lastValidBlockHeight: json.lastValidBlockHeight,
  };
}

export function jupiterBuyMints(tokenMint: string): {
  inputMint: string;
  outputMint: string;
} {
  return { inputMint: SOLANA_NATIVE_MINT, outputMint: tokenMint };
}

export function jupiterSellMints(tokenMint: string): {
  inputMint: string;
  outputMint: string;
} {
  return { inputMint: tokenMint, outputMint: SOLANA_NATIVE_MINT };
}
