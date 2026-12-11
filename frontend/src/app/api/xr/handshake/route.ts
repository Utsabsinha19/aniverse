import { NextRequest, NextResponse } from "next/server";
import {
  createXrBridgeSession,
  getPlatformBridgeCapability,
  XrTargetPlatform,
} from "@/core/clients/xr-bridge";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, targetPlatform } = body;

    if (!userId || !targetPlatform) {
      return NextResponse.json(
        { error: "userId and targetPlatform are required" },
        { status: 400 }
      );
    }

    const validPlatforms: XrTargetPlatform[] = [
      "ANIVERSE_HOLODECK",
      "VRCHAT",
      "VISION_OS",
      "HORIZON_WORLDS",
      "UNREAL_ENGINE_5",
    ];

    if (!validPlatforms.includes(targetPlatform)) {
      return NextResponse.json(
        { error: `Invalid target platform. Supported: ${validPlatforms.join(", ")}` },
        { status: 400 }
      );
    }

    const { data, error } = await createXrBridgeSession(userId, targetPlatform);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const capability = getPlatformBridgeCapability(targetPlatform);

    return NextResponse.json({
      success: true,
      session: data,
      capability,
      handshakeUrl: `webxr://bridge.aniverse.io/session/${data?.session_token}`,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to establish XR bridge handshake" },
      { status: 500 }
    );
  }
}
