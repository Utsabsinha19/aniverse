"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function transcodeUniversalMediaFormat(
  projectId: string,
  targetFormats: ("MANGA_PDF" | "VERTICAL_VIDEO_9_16" | "WEBXR_HOLODECK" | "AUDIO_LIGHT_NOVEL")[]
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  // Verify project ownership
  const { data: project } = await supabase
    .from("manga_projects")
    .select("id")
    .match({ id: projectId, user_id: user.id })
    .single();

  if (!project) throw new Error("Forbidden: Project not found");

  const outputs = [];
  for (const format of targetFormats) {
    const assetUrl = `https://cdn.aniverse.io/outputs/${projectId}/${format.toLowerCase()}.bin`;
    const { data, error } = await supabase
      .from("universal_media_outputs")
      .insert({ project_id: projectId, format_type: format, asset_url: assetUrl })
      .select()
      .single();

    if (!error && data) outputs.push(data);
  }

  try {
    revalidateTag(`universal-outputs-${projectId}`);
  } catch {
    // Graceful handling outside of Next.js tag cache
  }

  return { success: true, outputs };
}
