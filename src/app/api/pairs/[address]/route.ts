import { NextRequest, NextResponse } from "next/server";
import { fetchO1Token } from "@/lib/o1";
import { fetchDexScreenerToken } from "@/lib/dexscreener";
import { isSolanaAddress } from "@/lib/chain-mode";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ address: string }> },
) {
  try {
    const { address } = await ctx.params;
    const chainParam = req.nextUrl.searchParams.get("chain");
    const chain =
      chainParam === "solana" || isSolanaAddress(address) ? "solana" : "base";

    if (chain === "solana") {
      const pair = await fetchDexScreenerToken(address, "solana");
      if (!pair) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }
      return NextResponse.json({ pair });
    }

    const pair = await fetchO1Token(address);
    if (!pair) {
      // Fallback: DexScreener Base token
      const ds = await fetchDexScreenerToken(address, "base");
      if (ds) return NextResponse.json({ pair: ds });
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ pair: { ...pair, chain: "base" as const } });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to load pair" }, { status: 502 });
  }
}
