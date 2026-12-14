import { NextRequest, NextResponse } from "next/server";
import { fetchO1Token } from "@/lib/o1";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ address: string }> },
) {
  try {
    const { address } = await ctx.params;
    const pair = await fetchO1Token(address);
    if (!pair) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ pair });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to load pair" }, { status: 502 });
  }
}
