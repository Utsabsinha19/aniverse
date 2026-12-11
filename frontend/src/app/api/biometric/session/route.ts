import { NextRequest, NextResponse } from "next/server";
import {
  logBiometricSession,
  getBiometricSessions,
  calculateBiometricSceneAdaptation,
} from "@/core/clients/biometric";
import { getUser } from "@/core/clients/supabase-server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const paramUser = searchParams.get("userId");
  const user = await getUser();
  const userId: string = paramUser || user?.id || "usr-demo-01";

  const logs = await getBiometricSessions(userId);
  return NextResponse.json({ logs });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = await getUser();
    const userId: string = body.userId || user?.id || "usr-demo-01";

    const { sessionId, heartRate, focusIndex } = body;

    if (!sessionId || typeof heartRate !== "number") {
      return NextResponse.json(
        { error: "sessionId and heartRate are required" },
        { status: 400 }
      );
    }

    const log = await logBiometricSession({
      userId,
      sessionId,
      heartRate,
      focusIndex: typeof focusIndex === "number" ? focusIndex : 0.75,
    });

    const adaptation = calculateBiometricSceneAdaptation(
      heartRate,
      typeof focusIndex === "number" ? focusIndex : 0.75
    );

    return NextResponse.json({
      success: true,
      log,
      adaptation,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to log biometric session" },
      { status: 500 }
    );
  }
}
