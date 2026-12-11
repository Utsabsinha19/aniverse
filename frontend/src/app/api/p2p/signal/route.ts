import { NextRequest, NextResponse } from "next/server";
import {
  updateMeshNodeTelemetry,
  getMeshNodeStats,
  evaluateMeshBadges,
  type P2PSignalPayload,
} from "@/core/clients/p2p-mesh";
import { getUser } from "@/core/clients/supabase-server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const paramId = searchParams.get("userId");
  const user = await getUser();
  const userId: string = paramId || user?.id || "usr-demo-01";

  const stats = await getMeshNodeStats(userId);
  const badges = evaluateMeshBadges(stats.bytes_shared);

  return NextResponse.json({ stats, badges });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = await getUser();
    const userId = body.userId || user?.id || "usr-demo-01";

    const { signal, bytesSharedDelta, activePeers } = body;

    // Handle telemetry update if provided
    let nodeStats = null;
    if (typeof bytesSharedDelta === "number") {
      nodeStats = await updateMeshNodeTelemetry({
        userId,
        bytesSharedDelta,
        activePeers: activePeers || 4,
      });
    }

    // Echo/relay signaling exchange payload
    const relayResponse: P2PSignalPayload = {
      roomId: signal?.roomId || "global-mesh-lounge",
      peerId: signal?.peerId || userId,
      type: signal?.type || "heartbeat",
      data: signal?.data || { status: "connected", synchronized: true },
    };

    return NextResponse.json({
      success: true,
      signal: relayResponse,
      nodeStats,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to exchange P2P signal" },
      { status: 500 }
    );
  }
}
