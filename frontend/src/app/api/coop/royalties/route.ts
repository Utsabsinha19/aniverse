import { NextRequest, NextResponse } from "next/server";
import {
  getCreatorRoyalties,
  distributeRoyaltyPayment,
  getCreatorCoopTokens,
} from "@/core/clients/creator-coop";
import { getUser } from "@/core/clients/supabase-server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const paramId = searchParams.get("creatorId");
  const user = await getUser();
  const creatorId: string = paramId || user?.id || "usr-demo-01";

  const royalties = await getCreatorRoyalties(creatorId);
  const tokens = await getCreatorCoopTokens(creatorId);

  return NextResponse.json({ royalties, tokens });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = await getUser();
    const creatorId = body.creatorId || user?.id || "usr-demo-01";
    const { amountUsd, mangaTitle } = body;

    if (!amountUsd || typeof amountUsd !== "number") {
      return NextResponse.json(
        { error: "amountUsd is required and must be a number" },
        { status: 400 }
      );
    }

    const royalty = await distributeRoyaltyPayment({
      creatorId,
      amountUsd,
      mangaTitle,
    });

    const tokens = await getCreatorCoopTokens(creatorId);

    return NextResponse.json({
      success: true,
      royalty,
      tokens,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to process royalty payment" },
      { status: 500 }
    );
  }
}
