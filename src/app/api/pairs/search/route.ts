import { NextRequest, NextResponse } from "next/server";
import { fetchO1Token, searchO1TokensDetailed } from "@/lib/o1";
import { normalizeContractQuery } from "@/lib/o1-search-local";

export const dynamic = "force-dynamic";

const ADDR_RE = /^0x[a-fA-F0-9]{40}$/i;

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q")?.trim() ?? "";
    if (!q) {
      return NextResponse.json({ pairs: [], q: "" });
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

    // Exact / normalized address: detail lookup so paste-CA never looks broken
    const { exact, candidates } = normalizeContractQuery(q);
    if (pairs.length === 0 && (exact || candidates.length)) {
      for (const addr of exact ? [exact] : candidates.slice(0, 6)) {
        const one = await fetchO1Token(addr);
        if (one) {
          pairs = [one];
          break;
        }
      }
    }

    return NextResponse.json({
      pairs,
      q,
      market,
      degraded: Boolean(degraded),
      invalidAddress: Boolean(invalidAddress && pairs.length === 0),
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error(error);
    // Soft-fail — empty results beat a scary error for discover UX
    return NextResponse.json({
      pairs: [],
      q: req.nextUrl.searchParams.get("q")?.trim() ?? "",
      degraded: true,
      fetchedAt: new Date().toISOString(),
    });
  }
}
