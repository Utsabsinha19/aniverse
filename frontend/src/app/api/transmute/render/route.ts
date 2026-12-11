import { NextRequest, NextResponse } from "next/server";
import {
  createTransmuteJob,
  estimateTransmutationTime,
  synthesizeLightfieldManifest,
  TransmuteTargetFormat,
} from "@/core/clients/biosynthetic-transmuter";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, targetFormat } = body;

    if (!projectId || !targetFormat) {
      return NextResponse.json(
        { error: "projectId and targetFormat are required" },
        { status: 400 }
      );
    }

    const validFormats: TransmuteTargetFormat[] = [
      "LIGHTFIELD_8K",
      "HOLOGRAPHIC_SPATIAL",
      "NEURAL_HAPTIC_STREAM",
      "AUDIO_LIGHT_NOVEL",
    ];

    if (!validFormats.includes(targetFormat)) {
      return NextResponse.json(
        { error: `Invalid format. Must be one of: ${validFormats.join(", ")}` },
        { status: 400 }
      );
    }

    const { data, error } = await createTransmuteJob(projectId, targetFormat);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const manifest = synthesizeLightfieldManifest(targetFormat);
    const estimatedSeconds = estimateTransmutationTime(targetFormat);

    return NextResponse.json({
      success: true,
      transmuteJob: data,
      manifest,
      estimatedSeconds,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Transmute render initiation failed" },
      { status: 500 }
    );
  }
}
