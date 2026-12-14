import { NextRequest, NextResponse } from "next/server";
import { quoteKyberSwap } from "@/lib/kyber-swap";

export const dynamic = "force-dynamic";

const ADDR_RE = /^0x[a-fA-F0-9]{40}$/i;
/** Kyber native ETH sentinel is a valid 40-hex address form. */

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      tokenIn?: string;
      tokenOut?: string;
      amountIn?: string;
      wallet?: string;
      slippageBps?: number;
    };

    const tokenIn = body.tokenIn?.trim() ?? "";
    const tokenOut = body.tokenOut?.trim() ?? "";
    const amountIn = body.amountIn?.trim() ?? "";
    const wallet = body.wallet?.trim() ?? "";
    const slippageBps = Number(body.slippageBps ?? 100);

    if (!ADDR_RE.test(tokenIn) || !ADDR_RE.test(tokenOut) || !ADDR_RE.test(wallet)) {
      return NextResponse.json(
        { error: "Invalid token or wallet address" },
        { status: 400 },
      );
    }
    if (!/^\d+$/.test(amountIn) || BigInt(amountIn) <= 0n) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const quote = await quoteKyberSwap({
      tokenIn,
      tokenOut,
      amountIn,
      wallet,
      slippageBps: Number.isFinite(slippageBps) ? slippageBps : 100,
    });

    return NextResponse.json({ quote });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to quote DEX swap",
      },
      { status: 502 },
    );
  }
}
