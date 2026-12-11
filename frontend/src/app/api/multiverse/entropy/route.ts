import { NextRequest, NextResponse } from "next/server";
import { calculateMultiverseEntropyScore, getProjectTimelines } from "@/core/clients/multiverse";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const countParam = searchParams.get("branchCount");

    let count = countParam ? parseInt(countParam, 10) : 0;

    if (projectId && !countParam) {
      const { data } = await getProjectTimelines(projectId);
      count = data?.length || 0;
    }

    const entropy = calculateMultiverseEntropyScore(count);

    return NextResponse.json({
      success: true,
      projectId: projectId || null,
      entropy,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { branchCount = 1 } = body;
    const entropy = calculateMultiverseEntropyScore(Number(branchCount));

    return NextResponse.json({
      success: true,
      entropy,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
