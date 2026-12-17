import { NextRequest, NextResponse } from "next/server";
import { quoteJupiterSwap } from "@/lib/jupiter";
import { isSolanaAddress, SOLANA_NATIVE_MINT } from "@/lib/chain-mode";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      inputMint?: string;
      outputMint?: string;
      amount?: string;
      slippageBps?: number;
    };

    const inputMint = body.inputMint?.trim() || SOLANA_NATIVE_MINT;
    const outputMint = body.outputMint?.trim();
    const amount = body.amount?.trim();
    const slippageBps = Number(body.slippageBps ?? 100);

    if (
      !outputMint ||
      (!isSolanaAddress(outputMint) && outputMint !== SOLANA_NATIVE_MINT)
    ) {
      return NextResponse.json(
        { error: "Valid outputMint required" },
        { status: 400 },
      );
    }
    if (!amount || !/^\d+$/.test(amount)) {
      return NextResponse.json(
        { error: "amount must be an integer string (lamports / raw)" },
        { status: 400 },
      );
    }

    const quote = await quoteJupiterSwap({
      inputMint,
      outputMint,
      amount,
      slippageBps: Number.isFinite(slippageBps) ? slippageBps : 100,
    });

    return NextResponse.json({ quote });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Jupiter quote failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
