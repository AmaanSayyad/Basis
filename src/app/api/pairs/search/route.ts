import { NextRequest, NextResponse } from "next/server";
import { fetchO1Token, searchO1TokensDetailed } from "@/lib/o1";
import { normalizeContractQuery } from "@/lib/o1-search-local";
import { searchDexScreener } from "@/lib/dexscreener";
import { isSolanaAddress } from "@/lib/chain-mode";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    if (!q) {
      return NextResponse.json({ pairs: [], q: "" });
    }

    const chainParam = req.nextUrl.searchParams.get("chain");
    const chain =
      chainParam === "solana" || isSolanaAddress(q) ? "solana" : "base";

    if (chain === "solana") {
      const limit = Number(req.nextUrl.searchParams.get("limit") ?? "25");
      const pairs = await searchDexScreener(
        q,
        Math.min(Number.isFinite(limit) && limit > 0 ? limit : 25, 25),
        "solana",
      );
      return NextResponse.json({
        pairs,
        q,
        chain: "solana",
        market: "all",
        degraded: false,
        invalidAddress: false,
        fetchedAt: new Date().toISOString(),
      });
    }

    const marketParam = req.nextUrl.searchParams.get("market");
    const market =
      marketParam === "rwa" || marketParam === "standard" || marketParam === "all"
        ? marketParam
        : "all";

    const limit = Number(req.nextUrl.searchParams.get("limit") ?? "25");
    const { pairs: searched, degraded, invalidAddress } =
      await searchO1TokensDetailed(q, {
        market,
        limit: Math.min(Number.isFinite(limit) && limit > 0 ? limit : 25, 25),
      });

    let pairs = searched;

    // One detail lookup for a valid CA when search missed (skip when already rate-limited)
    const { exact } = normalizeContractQuery(q);
    if (pairs.length === 0 && exact && !degraded) {
      const one = await fetchO1Token(exact);
      if (one) pairs = [one];
    }

    return NextResponse.json({
      pairs: pairs.map((p) => ({ ...p, chain: "base" as const })),
      q,
      chain: "base",
      market,
      degraded: Boolean(degraded),
      invalidAddress: Boolean(invalidAddress && pairs.length === 0),
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({
      pairs: [],
      q: req.nextUrl.searchParams.get("q")?.trim() ?? "",
      degraded: true,
      fetchedAt: new Date().toISOString(),
    });
  }
}
