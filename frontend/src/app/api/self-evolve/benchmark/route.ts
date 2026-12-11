import { NextRequest, NextResponse } from "next/server";
import {
  evaluateModelQualityBenchmark,
  generateFineTuningAdvice,
} from "@/core/clients/self-evolve";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      panelArtQuality = 0.86,
      voiceDubNaturalness = 0.81,
      motionSmoothness = 0.89,
      audienceRetentionRate = 0.78,
    } = body;

    const benchmark = evaluateModelQualityBenchmark(
      Number(panelArtQuality),
      Number(voiceDubNaturalness),
      Number(motionSmoothness),
      Number(audienceRetentionRate)
    );

    const recommendation = generateFineTuningAdvice(benchmark);

    return NextResponse.json({
      success: true,
      benchmark,
      recommendation,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  const benchmark = evaluateModelQualityBenchmark(0.88, 0.84, 0.91, 0.82);
  const recommendation = generateFineTuningAdvice(benchmark);

  return NextResponse.json({
    success: true,
    benchmark,
    recommendation,
  });
}
