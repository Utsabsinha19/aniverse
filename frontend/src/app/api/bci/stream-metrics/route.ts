import { NextRequest, NextResponse } from "next/server";
import {
  recordBciNeuralStream,
  getRecentNeuralStreams,
  computeCognitiveSceneAdaptation,
  extractEegSpectralFeatures,
} from "@/core/clients/bci-direct";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, valenceScore = 0, cognitiveLoad = 0.5, focusAttention = 0.5, microvolts } = body;

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const bandPowers = microvolts && Array.isArray(microvolts)
      ? extractEegSpectralFeatures(microvolts)
      : undefined;

    const { data, error } = await recordBciNeuralStream({
      userId,
      valenceScore: Number(valenceScore),
      cognitiveLoad: Number(cognitiveLoad),
      focusAttention: Number(focusAttention),
      frequencyBandPowers: bandPowers,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const adaptation = computeCognitiveSceneAdaptation(
      Number(valenceScore),
      Number(cognitiveLoad),
      Number(focusAttention)
    );

    return NextResponse.json({
      success: true,
      record: data,
      adaptation,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  const { data, error } = await getRecentNeuralStreams(userId);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, streams: data || [] });
}
