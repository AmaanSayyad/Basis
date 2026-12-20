import { NextRequest, NextResponse } from "next/server";
import { fetchO1StockPairs } from "@/lib/o1";
import { fetchSolanaTrending, pinBasisSol } from "@/lib/dexscreener";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const sort = req.nextUrl.searchParams.get("sort") ?? "trending";
    const limit = Number(req.nextUrl.searchParams.get("limit") ?? "50");
    const cursor = req.nextUrl.searchParams.get("cursor") ?? undefined;
    const stock = req.nextUrl.searchParams.get("stock")?.toUpperCase();
    const chainParam = req.nextUrl.searchParams.get("chain");
    const chain = chainParam === "solana" ? "solana" : "base";
    const capped = Math.min(Number.isFinite(limit) && limit > 0 ? limit : 25, 25);

    if (chain === "solana") {
      const pairs = await fetchSolanaTrending(capped);
      return NextResponse.json({
        pairs,
        nextCursor: null,
        chain: "solana",
        marketOpen: true,
        fetchedAt: new Date().toISOString(),
      });
    }

    const { pairs, nextCursor } = await fetchO1StockPairs({
      sort,
      limit: capped,
      cursor,
    });

    const filtered = stock
      ? pairs.filter((p) => p.stockSymbol.toUpperCase() === stock)
      : await pinBasisSol(pairs, capped);

    return NextResponse.json({
      pairs: filtered.map((p) => ({
        ...p,
        chain: p.chain ?? ("base" as const),
      })),
      nextCursor,
      chain: "base",
      marketOpen: isUsMarketOpenProxy(),
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error(error);
    const message =
      error instanceof Error && /429/.test(error.message)
        ? "Pairs rate limited - retry in a moment"
        : "Failed to load pairs";
    return NextResponse.json(
      { error: message, pairs: [] },
      { status: 502 },
    );
  }
}

function isUsMarketOpenProxy() {
  const et = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/New_York" }),
  );
  const day = et.getDay();
  if (day === 0 || day === 6) return false;
  const minutes = et.getHours() * 60 + et.getMinutes();
  return minutes >= 9 * 60 + 30 && minutes < 16 * 60;
}
