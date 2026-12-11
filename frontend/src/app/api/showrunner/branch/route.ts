import { NextRequest, NextResponse } from "next/server";
import {
  aggregateCommunityFeedback,
  createShowrunnerSession,
  getShowrunnerSessions,
  approveShowrunnerSession,
} from "@/core/clients/showrunner";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mangaId = searchParams.get("mangaId");

  if (!mangaId) {
    return NextResponse.json(
      { error: "mangaId parameter is required" },
      { status: 400 }
    );
  }

  const sessions = await getShowrunnerSessions(mangaId);
  return NextResponse.json({ sessions });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mangaId, chapterNumber, action, sessionId } = body;

    if (action === "approve" && sessionId) {
      const approved = await approveShowrunnerSession(sessionId);
      return NextResponse.json({ success: true, session: approved });
    }

    if (!mangaId || typeof chapterNumber !== "number") {
      return NextResponse.json(
        { error: "mangaId and chapterNumber are required" },
        { status: 400 }
      );
    }

    const signal = await aggregateCommunityFeedback(mangaId, chapterNumber);
    const recommendation = signal.branch_recommendation;

    const session = await createShowrunnerSession({
      mangaId,
      proposedBranchTitle: `AI Revision based on: ${recommendation}`,
      scriptRevisions: {
        recommendation,
        avg_sentiment: signal.avg_sentiment,
        top_character: signal.top_requested_character,
        narrative_notes: `Audience sentiment evaluated at ${signal.avg_sentiment}/5.0. Requested focus on ${signal.top_requested_character}.`,
      },
    });

    return NextResponse.json({
      success: true,
      session,
      recommendation,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to trigger showrunner branch" },
      { status: 500 }
    );
  }
}
