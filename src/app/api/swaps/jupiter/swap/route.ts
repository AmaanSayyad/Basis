import { NextRequest, NextResponse } from "next/server";
import { buildJupiterSwap, type JupiterQuote } from "@/lib/jupiter";
import { isSolanaAddress } from "@/lib/chain-mode";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      quote?: JupiterQuote;
      userPublicKey?: string;
    };

    const userPublicKey = body.userPublicKey?.trim();
    if (!userPublicKey || !isSolanaAddress(userPublicKey)) {
      return NextResponse.json(
        { error: "Valid Solana userPublicKey required" },
        { status: 400 },
      );
    }
    if (!body.quote?.raw || !body.quote.outAmount) {
      return NextResponse.json(
        { error: "Jupiter quote payload required" },
        { status: 400 },
      );
    }

    const swap = await buildJupiterSwap({
      quote: body.quote,
      userPublicKey,
    });

    return NextResponse.json({ swap });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Jupiter swap build failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
