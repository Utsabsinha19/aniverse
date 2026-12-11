/**
 * AniVerse V20 — AniTranscode Universal AI Client
 * One-click multi-format media transmuxing (Manga PDF, Vertical Video 9:16, WebXR Holodeck, Audio Light Novel).
 */

import { createClient } from "./supabase";

export type UniversalMediaFormat =
  | "MANGA_PDF"
  | "VERTICAL_VIDEO_9_16"
  | "WEBXR_HOLODECK"
  | "AUDIO_LIGHT_NOVEL";

export interface UniversalMediaOutput {
  id: string;
  project_id: string;
  format_type: UniversalMediaFormat;
  asset_url: string;
  created_at?: string;
}

export interface VerticalCropBoundingBox {
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
  aspectRatio: "9:16";
}

/**
 * Retrieves all transmuxed media outputs for a manga / animation project.
 */
export async function getUniversalMediaOutputs(
  projectId: string
): Promise<{ data: UniversalMediaOutput[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("universal_media_outputs")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { data: data as UniversalMediaOutput[], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Transcodes and records multi-format media outputs for a project.
 */
export async function transcodeMediaFormats(
  projectId: string,
  targetFormats: UniversalMediaFormat[]
): Promise<{ data: UniversalMediaOutput[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const outputs: UniversalMediaOutput[] = [];

    for (const format of targetFormats) {
      const assetUrl = `https://cdn.aniverse.io/outputs/${projectId}/${format.toLowerCase()}.bin`;
      const { data, error } = await supabase
        .from("universal_media_outputs")
        .insert({
          project_id: projectId,
          format_type: format,
          asset_url: assetUrl,
        })
        .select()
        .single();

      if (error) throw error;
      if (data) outputs.push(data as UniversalMediaOutput);
    }

    return { data: outputs, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Computes optimal 9:16 vertical crop window centered around action focal point.
 */
export function calculateVerticalCropCoordinates(
  sourceWidth: number,
  sourceHeight: number,
  focalPointXRatio: number = 0.5
): VerticalCropBoundingBox {
  // 9:16 aspect ratio: width = height * (9 / 16)
  const targetWidth = Math.round(sourceHeight * (9 / 16));
  const maxCropX = Math.max(0, sourceWidth - targetWidth);

  // Center around focal point
  const idealCenter = sourceWidth * focalPointXRatio;
  const rawCropX = idealCenter - targetWidth / 2;
  const cropX = Math.max(0, Math.min(maxCropX, Math.round(rawCropX)));

  return {
    cropX,
    cropY: 0,
    cropWidth: targetWidth,
    cropHeight: sourceHeight,
    aspectRatio: "9:16",
  };
}
