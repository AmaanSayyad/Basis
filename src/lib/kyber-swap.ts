/** KyberSwap aggregator on Base — quote + build calldata for wallet swaps. */

const KYBER = "https://aggregator-api.kyberswap.com/base/api/v1";
const CLIENT = "basis-app";

export type DexSwapQuote = {
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  amountOut: string;
  amountOutUsd?: number;
  router: `0x${string}`;
  data: `0x${string}`;
  value: string;
  gas?: string;
};

type RouteSummary = Record<string, unknown>;

function kyberHeaders(): HeadersInit {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    "x-client-id": CLIENT,
    "User-Agent": "basis/1.0",
  };
}

async function kyberGet(path: string): Promise<unknown> {
  const res = await fetch(`${KYBER}${path}`, {
    headers: kyberHeaders(),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Kyber quote failed (${res.status}) ${text.slice(0, 120)}`);
  }
  return res.json();
}

async function kyberPost(path: string, body: unknown): Promise<unknown> {
  const res = await fetch(`${KYBER}${path}`, {
    method: "POST",
    headers: kyberHeaders(),
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Kyber build failed (${res.status}) ${text.slice(0, 120)}`);
  }
  return res.json();
}

/**
 * Get an executable Base swap for the connected wallet.
 * slippageBps: 100 = 1%.
 */
export async function quoteKyberSwap(input: {
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  wallet: string;
  slippageBps: number;
}): Promise<DexSwapQuote> {
  const { tokenIn, tokenOut, amountIn, wallet, slippageBps } = input;
  if (!amountIn || BigInt(amountIn) <= 0n) {
    throw new Error("Amount must be greater than zero");
  }

  const params = new URLSearchParams({
    tokenIn,
    tokenOut,
    amountIn,
    gasInclude: "true",
  });

  const routeJson = (await kyberGet(`/routes?${params}`)) as {
    code?: number;
    message?: string;
    data?: { routeSummary?: RouteSummary; routerAddress?: string };
  };

  if (routeJson.code !== 0 || !routeJson.data?.routeSummary) {
    throw new Error(routeJson.message || "No swap route found on Base");
  }

  const router = (routeJson.data.routerAddress ||
    "0x6131B5fae19EA4f9D964eAc0408E4408b66337b5") as `0x${string}`;

  // Kyber: slippageTolerance is in bps (100 = 1%)
  const built = (await kyberPost("/route/build", {
    routeSummary: routeJson.data.routeSummary,
    sender: wallet,
    recipient: wallet,
    slippageTolerance: Math.max(1, Math.min(slippageBps, 5000)),
  })) as {
    code?: number;
    message?: string;
    data?: {
      data?: string;
      routerAddress?: string;
      amountIn?: string;
      amountOut?: string;
      amountOutUsd?: string;
      gas?: string;
      value?: string;
    };
  };

  if (built.code !== 0 || !built.data?.data) {
    throw new Error(built.message || "Could not build swap transaction");
  }

  const calldata = built.data.data;
  if (!calldata.startsWith("0x")) {
    throw new Error("Invalid swap calldata");
  }

  return {
    tokenIn,
    tokenOut,
    amountIn: built.data.amountIn || amountIn,
    amountOut: built.data.amountOut || "0",
    amountOutUsd: built.data.amountOutUsd
      ? Number(built.data.amountOutUsd)
      : undefined,
    router: (built.data.routerAddress || router) as `0x${string}`,
    data: calldata as `0x${string}`,
    value: built.data.value || "0",
    gas: built.data.gas,
  };
}
