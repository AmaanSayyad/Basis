import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/** Spot ETH/USD for pay-with-ETH buy sizing. */
export async function GET() {
  try {
    const res = await fetch("https://api.coinbase.com/v2/prices/ETH-USD/spot", {
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `ETH price upstream ${res.status}` },
        { status: 502 },
      );
    }
    const json = (await res.json()) as { data?: { amount?: string } };
    const priceUsd = Number(json?.data?.amount);
    if (!(priceUsd > 0)) {
      return NextResponse.json({ error: "Invalid ETH price" }, { status: 502 });
    }
    return NextResponse.json({ priceUsd });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "ETH price failed" },
      { status: 500 },
    );
  }
}
