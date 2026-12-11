import { NextRequest, NextResponse } from "next/server";
import {
  syncQuantumAssetState,
  predictiveMeshPrefetch,
} from "@/core/clients/quantum-mesh";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { assetId, spatialRoomId, transformMatrix, latencyMs } = body;

    if (!assetId || !transformMatrix) {
      return NextResponse.json(
        { error: "assetId and transformMatrix are required" },
        { status: 400 }
      );
    }

    const { data, error } = await syncQuantumAssetState({
      assetId,
      spatialRoomId,
      transformMatrix,
      latencyMs: latencyMs || 1,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const prefetch = predictiveMeshPrefetch(
      transformMatrix.position,
      [0.1, 0.0, 0.4],
      0.016
    );

    return NextResponse.json({
      success: true,
      state: data,
      prefetch,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to sync quantum mesh asset" },
      { status: 500 }
    );
  }
}
