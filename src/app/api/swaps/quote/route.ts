import { NextResponse } from "next/server";
import { O1ApiError, quoteO1Swap } from "@/lib/o1-swaps";
import type { SwapSide } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      wallet?: string;
      tokenAddress?: string;
      side?: SwapSide;
      amountInRaw?: string;
      slippageBps?: number;
      settlementToken?: string;
    };

    if (
      !body.wallet ||
      !body.tokenAddress ||
      !body.side ||
      !body.amountInRaw ||
      body.slippageBps == null
    ) {
      return NextResponse.json(
        { error: "wallet, tokenAddress, side, amountInRaw, slippageBps required" },
        { status: 400 },
      );
    }

    if (!["buy", "sell"].includes(body.side)) {
      return NextResponse.json({ error: "side must be buy or sell" }, { status: 400 });
    }

    const quote = await quoteO1Swap({
      wallet: body.wallet,
      tokenAddress: body.tokenAddress,
      side: body.side,
      amountInRaw: body.amountInRaw,
      slippageBps: Math.min(4999, Math.max(0, Math.round(body.slippageBps))),
      settlementToken: body.settlementToken,
    });

    return NextResponse.json({ quote });
  } catch (e) {
    if (e instanceof O1ApiError) {
      return NextResponse.json(
        {
          error: e.message,
          code: e.code,
          action: e.action,
          retryAfterSec: e.retryAfterSec,
        },
        {
          status: e.status,
          headers:
            e.retryAfterSec != null
              ? { "Retry-After": String(e.retryAfterSec) }
              : undefined,
        },
      );
    }
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Quote failed" },
      { status: 500 },
    );
  }
}
