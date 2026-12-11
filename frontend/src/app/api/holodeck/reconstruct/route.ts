import { NextRequest, NextResponse } from "next/server";
import { reconstruct4DVolumetricScene, getVolumetricScenes } from "@/core/clients/holodeck";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, frameIndex = 0, nerfWeightsUrl, spatialAudio } = body;

    if (!projectId) {
      return NextResponse.json({ error: "projectId is required" }, { status: 400 });
    }

    const { data, error } = await reconstruct4DVolumetricScene({
      projectId,
      frameIndex: Number(frameIndex),
      nerfWeightsUrl,
      spatialAudio,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      scene: data,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("projectId");

  if (!projectId) {
    return NextResponse.json({ error: "projectId is required" }, { status: 400 });
  }

  const { data, error } = await getVolumetricScenes(projectId);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, scenes: data || [] });
}
