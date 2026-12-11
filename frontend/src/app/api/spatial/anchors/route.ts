import { NextRequest, NextResponse } from "next/server";
import { getSpatialAnchors, saveSpatialAnchor } from "@/core/clients/spatial-ar";
import { getUser } from "@/core/clients/supabase-server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const paramId = searchParams.get("userId");
  const user = await getUser();
  const userId: string = paramId || user?.id || "usr-demo-01";

  const anchors = await getSpatialAnchors(userId);
  return NextResponse.json({ anchors });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = await getUser();
    const userId = body.userId || user?.id || "usr-demo-01";

    const { roomLabel, transform, deviceProfile } = body;

    if (!roomLabel || !transform) {
      return NextResponse.json(
        { error: "roomLabel and transform are required" },
        { status: 400 }
      );
    }

    const anchor = await saveSpatialAnchor({
      userId,
      roomLabel,
      transform,
      deviceProfile,
    });

    return NextResponse.json({ success: true, anchor });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to save spatial anchor" },
      { status: 500 }
    );
  }
}
