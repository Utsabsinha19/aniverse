import { NextRequest, NextResponse } from "next/server";
import {
  compileNeuralShader,
  getNeuralRenderCaches,
  estimateRenderLatency,
} from "@/core/clients/quantum-renderer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sceneId, gpuArchitecture = "WebGPU-Generic", enableCelShading = true, volumetricFogDensity = 0.3 } = body;

    if (!sceneId) {
      return NextResponse.json({ error: "sceneId is required" }, { status: 400 });
    }

    const { data, error } = await compileNeuralShader({
      sceneId,
      gpuArchitecture,
      enableCelShading,
      volumetricFogDensity,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const estimatedLatency = estimateRenderLatency(120000, "HIGH");

    return NextResponse.json({
      success: true,
      cache: data,
      estimatedLatencyMs: estimatedLatency,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sceneId = searchParams.get("sceneId");

    if (!sceneId) {
      return NextResponse.json({ error: "sceneId is required" }, { status: 400 });
    }

    const { data, error } = await getNeuralRenderCaches(sceneId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, caches: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
