"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  getTransmuteJobs,
  BiosyntheticTransmuteJob,
  TransmuteTargetFormat,
} from "@/core/clients/biosynthetic-transmuter";

/**
 * Blueprint 2: Next.js 14 Server Action for Bio-Synthetic Media Transmutation
 */
export async function requestBiosyntheticTransmutation(
  projectId: string,
  targetFormat: "LIGHTFIELD_8K" | "HOLOGRAPHIC_SPATIAL" | "NEURAL_HAPTIC_STREAM" | "AUDIO_LIGHT_NOVEL"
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

  if (!project) throw new Error("Forbidden: Project not found or unauthorized");

  const { data: transmuteJob, error } = await supabase
    .from("biosynthetic_transmute_jobs")
    .insert({
      project_id: projectId,
      target_format: targetFormat,
      status: "PENDING",
    })
    .select()
    .single();

  if (error) throw error;

  try {
    revalidateTag(`transmute-jobs-${projectId}`);
  } catch {
    // Graceful fallback outside Next.js tag cache
  }

  return { success: true, transmuteJob };
}

export async function fetchTransmuteJobsAction(
  projectId: string
): Promise<{
  success: boolean;
  jobs?: BiosyntheticTransmuteJob[];
  error?: string;
}> {
  try {
    if (!projectId) return { success: false, error: "Project ID is required" };
    const { data, error } = await getTransmuteJobs(projectId);
    if (error) return { success: false, error: error.message };
    return { success: true, jobs: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch transmute jobs" };
  }
}
