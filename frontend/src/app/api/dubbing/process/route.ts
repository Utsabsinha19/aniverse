import { NextRequest, NextResponse } from "next/server";
import {
  getLocalizedDubPackages,
  createLocalizedDubPackage,
} from "@/core/clients/dubbing-studio";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const animationId = searchParams.get("animationId");

  if (!animationId) {
    return NextResponse.json(
      { error: "animationId is required" },
      { status: 400 }
    );
  }

  const packages = await getLocalizedDubPackages(animationId);
  return NextResponse.json({ packages });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { animationId, languageCode, foleyStemUrl, voiceStemUrl, subtitleVttUrl } =
      body;

    if (!animationId || !languageCode) {
      return NextResponse.json(
        { error: "animationId and languageCode are required" },
        { status: 400 }
      );
    }

    const pkg = await createLocalizedDubPackage({
      animationId,
      languageCode,
      foleyStemUrl,
      voiceStemUrl,
      subtitleVttUrl,
    });

    return NextResponse.json({ success: true, package: pkg });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to process localization dub package" },
      { status: 500 }
    );
  }
}
