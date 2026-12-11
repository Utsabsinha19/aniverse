import { NextRequest, NextResponse } from "next/server";
import {
  createTimelineBranch,
  getProjectTimelines,
  calculateMultiverseEntropyScore,
} from "@/core/clients/multiverse";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, branchPointPanel, divergenceReason, customTitle } = body;

    if (!projectId || branchPointPanel === undefined || !divergenceReason) {
      return NextResponse.json(
        { error: "projectId, branchPointPanel, and divergenceReason are required" },
        { status: 400 }
      );
    }

    const { data, error } = await createTimelineBranch({
      projectId,
      branchPointPanel: Number(branchPointPanel),
      divergenceReason,
      customTitle,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      branch: data,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json({ error: "projectId is required" }, { status: 400 });
    }

    const { data, error } = await getProjectTimelines(projectId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const branchCount = data?.length || 0;
    const entropy = calculateMultiverseEntropyScore(branchCount);

    return NextResponse.json({
      success: true,
      timelines: data || [],
      entropy,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
