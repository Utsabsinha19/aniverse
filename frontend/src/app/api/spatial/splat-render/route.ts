import { NextRequest, NextResponse } from "next/server";
import {
  getSpatialWorldSplats,
  createSpatialWorldSplat,
} from "@/core/clients/gaussian-splat";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const panelId = searchParams.get("panelId") || undefined;

  const splats = await getSpatialWorldSplats(panelId);
  return NextResponse.json({ splats });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mangaPanelId, splatPlyUrl, cameraPath, pointCount, environmentTheme } =
      body;

    if (!mangaPanelId || !splatPlyUrl) {
      return NextResponse.json(
        { error: "mangaPanelId and splatPlyUrl are required" },
        { status: 400 }
      );
    }

    const splat = await createSpatialWorldSplat({
      mangaPanelId,
      splatPlyUrl,
      cameraPath,
      pointCount,
      environmentTheme,
    });

    return NextResponse.json({ success: true, splat });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to render 3D Gaussian Splat" },
      { status: 500 }
    );
  }
}
