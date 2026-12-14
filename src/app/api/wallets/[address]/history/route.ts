import { NextRequest, NextResponse } from "next/server";
import { fetchWalletTradeHistory } from "@/lib/wallet-history";

export const dynamic = "force-dynamic";

const ADDR_RE = /^0x[a-fA-F0-9]{40}$/;

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ address: string }> },
) {
  try {
    const { address } = await ctx.params;
    if (!ADDR_RE.test(address)) {
      return NextResponse.json({ error: "Invalid address" }, { status: 400 });
    }

    const trades = await fetchWalletTradeHistory(address);
    return NextResponse.json({
      trades,
      fetchedAt: new Date().toISOString(),
      source: process.env.O1_API_KEY ? "launch+basescan" : "basescan",
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to load wallet history", trades: [] },
      { status: 502 },
    );
  }
}
