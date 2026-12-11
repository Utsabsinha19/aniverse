import { NextRequest, NextResponse } from "next/server";
import {
  recordFeedbackSignal,
  aggregateCommunityFeedback,
} from "@/core/clients/showrunner";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mangaId, chapterNumber, sentimentScore, characterPopularity } = body;

    if (!mangaId || typeof chapterNumber !== "number") {
      return NextResponse.json(
        { error: "mangaId and chapterNumber are required" },
        { status: 400 }
      );
    }

    const signal = await recordFeedbackSignal({
      mangaId,
      chapterNumber,
      sentimentScore: Number(sentimentScore) || 3.5,
      characterPopularity: characterPopularity || {
        top_character: "Protagonist",
        votes: 1,
      },
    });

    const aggregate = await aggregateCommunityFeedback(mangaId, chapterNumber);

    return NextResponse.json({
      success: true,
      signal,
      aggregate,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to process feedback signals" },
      { status: 500 }
    );
  }
}
