import { NextRequest, NextResponse } from "next/server";
import {
  transcodeMediaFormats,
  getUniversalMediaOutputs,
  calculateVerticalCropCoordinates,
  UniversalMediaFormat,
} from "@/core/clients/universal-transcoder";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, targetFormats = ["MANGA_PDF", "VERTICAL_VIDEO_9_16", "WEBXR_HOLODECK", "AUDIO_LIGHT_NOVEL"] } = body;

    if (!projectId) {
      return NextResponse.json({ error: "projectId is required" }, { status: 400 });
    }

    const { data, error } = await transcodeMediaFormats(
      projectId,
      targetFormats as UniversalMediaFormat[]
    );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const verticalCrop = calculateVerticalCropCoordinates(1920, 1080, 0.5);

    return NextResponse.json({
      success: true,
      outputs: data || [],
      verticalCropMeta: verticalCrop,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json({ error: "projectId is required" }, { status: 400 });
    }

    const { data, error } = await getUniversalMediaOutputs(projectId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, outputs: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
