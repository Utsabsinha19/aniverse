import { NextRequest, NextResponse } from "next/server";
import { orchestrateSingularitySwarm } from "@/core/clients/singularity-agent";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { premise, genre = "Cyberpunk Shonen", targetPages = 3 } = body;

    if (!premise || typeof premise !== "string") {
      return NextResponse.json({ error: "premise string is required" }, { status: 400 });
    }

    const summary = await orchestrateSingularitySwarm(premise, genre, Number(targetPages));

    return NextResponse.json({
      success: true,
      summary,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
