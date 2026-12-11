import { NextRequest, NextResponse } from "next/server";
import { createVoiceCloneProfile } from "@/core/clients/neural-dub";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { characterName, sampleUrl } = body;

    if (!characterName || !sampleUrl) {
      return NextResponse.json(
        { error: "characterName and sampleUrl are required" },
        { status: 400 }
      );
    }

    const profile = await createVoiceCloneProfile(characterName, sampleUrl);
    return NextResponse.json({ success: true, profile });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to clone voice" },
      { status: 500 }
    );
  }
}
