import { NextRequest, NextResponse } from "next/server";
import {
  getQuantumKeys,
  generateQuantumLatticeKey,
  routeEdgeApiRequest,
  QuantumAlgorithm,
} from "@/core/clients/quantum-gateway";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({
        gateway: "AniGateway Pro Edge",
        version: "v2.0-quantum",
        status: "ONLINE",
        algorithms: ["ML-KEM-768", "ML-KEM-1024", "DILITHIUM-3"],
        postQuantumLatticeSecurity: true,
      });
    }

    const { data, error } = await getQuantumKeys(userId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, keys: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, keyAlias, algorithm = "ML-KEM-768", rateLimitRps = 100 } = body;

    if (!userId || !keyAlias) {
      return NextResponse.json(
        { error: "userId and keyAlias are required" },
        { status: 400 }
      );
    }

    const { data, error } = await generateQuantumLatticeKey({
      userId,
      keyAlias,
      algorithm: algorithm as QuantumAlgorithm,
      rateLimitRps: Number(rateLimitRps),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const routing = routeEdgeApiRequest("/api/v2/gateway");

    return NextResponse.json({
      success: true,
      key: data,
      routing,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
