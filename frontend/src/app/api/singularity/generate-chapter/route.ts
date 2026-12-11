import { NextRequest, NextResponse } from "next/server";
import {
  orchestrateSingularitySwarm,
  registerSingularityIpAgreement,
} from "@/core/clients/singularity-agent";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { premise, genre = "Cyberpunk Action", targetPages = 5, projectId, creatorId, royaltyPercentage = 15 } = body;

    if (!premise) {
      return NextResponse.json({ error: "premise is required" }, { status: 400 });
    }

    const summary = await orchestrateSingularitySwarm(premise, genre, Number(targetPages));

    let agreementRegistered = false;
    if (projectId && creatorId) {
      const res = await registerSingularityIpAgreement(projectId, creatorId, Number(royaltyPercentage));
      agreementRegistered = res.success;
    }

    return NextResponse.json({
      success: true,
      chapter: {
        swarmId: summary.swarmId,
        canonVerified: summary.canonVerified,
        totalPages: summary.totalPages,
        totalPanels: summary.totalPanels,
        qaScore: summary.qaScore,
        pages: summary.pages,
        ipAgreementRegistered: agreementRegistered,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
