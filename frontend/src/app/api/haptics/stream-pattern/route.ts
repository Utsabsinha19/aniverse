import { NextRequest, NextResponse } from "next/server";
import {
  recordHapticTelemetry,
  getRecentHapticStreams,
  synthesizeHapticPattern,
  HapticPatternCode,
} from "@/core/clients/haptics";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, patternCode = "SWORD_PARRY", intensity = 1.0, durationMs = 150 } = body;

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const pulse = synthesizeHapticPattern(patternCode as HapticPatternCode, Number(intensity));

    const { data, error } = await recordHapticTelemetry({
      userId,
      patternCode: patternCode as HapticPatternCode,
      intensity: Number(intensity),
      durationMs: Number(durationMs),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      pulse,
      record: data,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const { data, error } = await getRecentHapticStreams(userId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, streams: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
