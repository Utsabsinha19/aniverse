import { NextRequest, NextResponse } from "next/server";
import {
  getLiveVtuberStreams,
  startVtuberStream,
  evaluateChatToAvatarTrigger,
} from "@/core/clients/vtuber";
import { getUser } from "@/core/clients/supabase-server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const paramUser = searchParams.get("userId") || undefined;

  const streams = await getLiveVtuberStreams(paramUser);
  return NextResponse.json({ streams });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const user = await getUser();
    const userId: string = body.userId || user?.id || "usr-demo-01";

    if (body.action === "trigger") {
      const trigger = evaluateChatToAvatarTrigger(
        body.sender || "Anonymous",
        body.message || "Hello!",
        body.amountUsd
      );
      return NextResponse.json({ success: true, trigger });
    }

    if (!body.streamTitle) {
      return NextResponse.json(
        { error: "streamTitle is required" },
        { status: 400 }
      );
    }

    const stream = await startVtuberStream({
      userId,
      streamTitle: body.streamTitle,
      avatarId: body.avatarId,
    });

    return NextResponse.json({ success: true, stream });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to manage VTuber stream" },
      { status: 500 }
    );
  }
}
