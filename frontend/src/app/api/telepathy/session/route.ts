import { NextRequest, NextResponse } from "next/server";
import {
  decodeNeuralThoughtIntent,
  createTelepathySession,
} from "@/core/clients/telepathy-loop";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, alphaHz, betaHz, gammaHz, signalToNoiseRatio } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    const decoded = decodeNeuralThoughtIntent({
      alphaHz: alphaHz || 10.0,
      betaHz: betaHz || 16.0,
      gammaHz: gammaHz || 45.0,
      signalToNoiseRatio: signalToNoiseRatio !== undefined ? signalToNoiseRatio : 0.95,
    });

    const { data, error } = await createTelepathySession({
      userId,
      thoughtIntentSummary: decoded.thoughtIntentSummary,
      cognitiveClarityScore: decoded.cognitiveClarityScore,
      decodedVisualPrompt: decoded.decodedVisualPrompt,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      session: data,
      decoded,
      autoDispatchedToAiQueue: decoded.autoDispatchEligible,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to process telepathy session" },
      { status: 500 }
    );
  }
}
