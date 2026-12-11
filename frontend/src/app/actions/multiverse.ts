"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getProjectTimelines, MultiverseTimeline } from "@/core/clients/multiverse";

export async function triggerMultiverseBranch(
  projectId: string,
  branchPointPanel: number,
  divergenceReason: string
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const { data: timeline, error: timelineError } = await supabase
    .from("multiverse_timelines")
    .insert({
      project_id: projectId,
      timeline_title: `Alternate Timeline: ${divergenceReason.slice(0, 30)}...`,
    })
    .select()
    .single();

  if (timelineError) throw timelineError;

  const { error: eventError } = await supabase
    .from("timeline_branch_events")
    .insert({
      timeline_id: timeline.id,
      branch_point_panel: branchPointPanel,
      divergence_reason: divergenceReason,
    });

  if (eventError) throw eventError;

  try {
    revalidateTag(`multiverse-graph-${projectId}`);
  } catch {
    // Graceful handling outside Next.js tag cache
  }

  return { success: true, timelineId: timeline.id };
}

export async function fetchProjectTimelinesAction(
  projectId: string
): Promise<{
  success: boolean;
  timelines?: MultiverseTimeline[];
  error?: string;
}> {
  try {
    if (!projectId) return { success: false, error: "Project ID is required" };
    const { data, error } = await getProjectTimelines(projectId);
    if (error) return { success: false, error: error.message };
    return { success: true, timelines: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
