import { NextResponse } from "next/server";
import { O1ApiError, prepareO1Swap } from "@/lib/o1-swaps";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      quoteId?: string;
      wallet?: string;
      permit2Signature?: string;
      riskAcknowledged?: boolean;
    };

    if (!body.quoteId || !body.wallet) {
      return NextResponse.json(
        { error: "quoteId and wallet required" },
        { status: 400 },
      );
    }

    const prepared = await prepareO1Swap({
      quoteId: body.quoteId,
      wallet: body.wallet,
      permit2Signature: body.permit2Signature,
      riskAcknowledged: body.riskAcknowledged,
    });

    return NextResponse.json({ prepared });
  } catch (e) {
    if (e instanceof O1ApiError) {
      return NextResponse.json(
        {
          error: e.message,
          code: e.code,
          action: e.action,
          retryAfterSec: e.retryAfterSec,
        },
        {
          status: e.status,
          headers:
            e.retryAfterSec != null
              ? { "Retry-After": String(e.retryAfterSec) }
              : undefined,
        },
      );
    }
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Prepare failed" },
      { status: 500 },
    );
  }
}
