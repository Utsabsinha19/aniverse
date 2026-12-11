import { NextRequest, NextResponse } from "next/server";
import {
  dispatchComputeJob,
  getComputeNodes,
} from "@/core/clients/gpu-grid";

export async function GET() {
  const nodes = await getComputeNodes();
  return NextResponse.json({ nodes });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectType, payload } = body;

    if (!projectType || !payload) {
      return NextResponse.json(
        { error: "projectType and payload are required" },
        { status: 400 }
      );
    }

    const job = await dispatchComputeJob({
      projectType,
      payload,
    });

    return NextResponse.json({ success: true, job });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to dispatch compute job" },
      { status: 500 }
    );
  }
}
