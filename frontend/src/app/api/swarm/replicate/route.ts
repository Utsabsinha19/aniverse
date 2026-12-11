import { NextRequest, NextResponse } from "next/server";
import {
  createSwarmReplicator,
  calculateSwarmMicroRoyalties,
} from "@/core/clients/swarm-replicator";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { parentMangaId, regionalLocale, swarmName, biometricScore } = body;

    if (!parentMangaId || !regionalLocale) {
      return NextResponse.json(
        { error: "parentMangaId and regionalLocale are required" },
        { status: 400 }
      );
    }

    const { data, error } = await createSwarmReplicator({
      parentMangaId,
      regionalLocale,
      swarmName,
      biometricScore,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const royalties = calculateSwarmMicroRoyalties(1, data?.biometric_engagement_score || 0.92);

    return NextResponse.json({
      success: true,
      swarm: data,
      projectedRoyalties: royalties,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to trigger swarm replication" },
      { status: 500 }
    );
  }
}
