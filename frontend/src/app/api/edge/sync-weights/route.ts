import { NextRequest, NextResponse } from "next/server";
import {
  getLatestEdgeModelWeights,
  submitFederatedGradients,
} from "@/core/clients/edge-mesh";

export async function GET() {
  const weights = await getLatestEdgeModelWeights();
  return NextResponse.json({ weights });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { modelVersion, gradientNorm, tasteCentroidDelta, sampleCount } = body;

    if (!modelVersion || typeof gradientNorm !== "number") {
      return NextResponse.json(
        { error: "modelVersion and gradientNorm are required" },
        { status: 400 }
      );
    }

    const result = await submitFederatedGradients({
      modelVersion,
      gradientNorm,
      tasteCentroidDelta: tasteCentroidDelta || [],
      sampleCount: sampleCount || 1,
    });

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to sync edge model weights" },
      { status: 500 }
    );
  }
}
