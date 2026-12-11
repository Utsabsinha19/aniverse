import { NextRequest, NextResponse } from "next/server";
import {
  getTransmuteJobs,
  synthesizeLightfieldManifest,
  TransmuteTargetFormat,
} from "@/core/clients/biosynthetic-transmuter";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const format = (searchParams.get("format") as TransmuteTargetFormat) || "LIGHTFIELD_8K";

    if (!projectId) {
      return NextResponse.json(
        { error: "projectId query parameter is required" },
        { status: 400 }
      );
    }

    const { data: jobs, error } = await getTransmuteJobs(projectId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const manifest = synthesizeLightfieldManifest(format);

    return NextResponse.json({
      success: true,
      projectId,
      manifest,
      jobs: jobs || [],
      streamEndpoints: {
        webrtcLightfield: `wss://edge.aniverse.io/stream/${projectId}/lightfield`,
        hapticsWebSocket: `wss://edge.aniverse.io/haptics/${projectId}`,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to retrieve transmute stream manifest" },
      { status: 500 }
    );
  }
}
