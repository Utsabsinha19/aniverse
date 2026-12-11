import { NextRequest, NextResponse } from "next/server";
import { registerComputeNode } from "@/core/clients/gpu-grid";
import { getUser } from "@/core/clients/supabase-server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = await getUser();
    const userId: string = body.userId || user?.id || "usr-demo-01";

    const { deviceName, vramGb, flopsTflops } = body;

    if (!deviceName || typeof vramGb !== "number") {
      return NextResponse.json(
        { error: "deviceName and vramGb are required" },
        { status: 400 }
      );
    }

    const node = await registerComputeNode({
      userId,
      deviceName,
      vramGb,
      flopsTflops: flopsTflops || 15.0,
    });

    return NextResponse.json({ success: true, node });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to join compute grid" },
      { status: 500 }
    );
  }
}
