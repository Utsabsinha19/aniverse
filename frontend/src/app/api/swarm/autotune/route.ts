import { NextRequest, NextResponse } from "next/server";
import { autotuneEpisodePacing } from "@/core/clients/swarm-replicator";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { hrvVariabilityMs, gazeDropoffRate } = body;

    const tuning = autotuneEpisodePacing(
      hrvVariabilityMs !== undefined ? parseFloat(hrvVariabilityMs) : 45.0,
      gazeDropoffRate !== undefined ? parseFloat(gazeDropoffRate) : 0.15
    );

    return NextResponse.json({
      success: true,
      tuning,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to autotune episode pacing" },
      { status: 500 }
    );
  }
}
