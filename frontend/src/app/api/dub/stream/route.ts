import { NextRequest, NextResponse } from "next/server";
import {
  getRealtimeDubStreams,
  registerDubStream,
  SUPPORTED_DUB_LANGUAGES,
} from "@/core/clients/neural-dub";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const malId = searchParams.get("malId");

  if (!malId) {
    return NextResponse.json(
      { error: "malId is required", supportedLanguages: SUPPORTED_DUB_LANGUAGES },
      { status: 400 }
    );
  }

  const streams = await getRealtimeDubStreams(Number(malId));
  return NextResponse.json({
    malId: Number(malId),
    streams,
    supportedLanguages: SUPPORTED_DUB_LANGUAGES,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { malId, targetLanguage, streamUrl } = body;

    if (!malId || !targetLanguage || !streamUrl) {
      return NextResponse.json(
        { error: "malId, targetLanguage, and streamUrl are required" },
        { status: 400 }
      );
    }

    const stream = await registerDubStream({
      malId: Number(malId),
      targetLanguage,
      streamUrl,
    });

    return NextResponse.json({ success: true, stream });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to register dub stream" },
      { status: 500 }
    );
  }
}
