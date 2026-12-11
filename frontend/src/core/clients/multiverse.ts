/**
 * AniVerse V21 — AniMultiverse AI Client
 * Autonomous Infinite Multiverse Engine, dynamic timeline branching, temporal paradox prevention,
 * and narrative Shannon entropy calculation.
 */

import { createClient } from "./supabase";

export interface MultiverseTimeline {
  id: string;
  project_id: string;
  timeline_title: string;
  entropy_score: number;
  created_at?: string;
  branch_events?: TimelineBranchEvent[];
}

export interface TimelineBranchEvent {
  id: string;
  timeline_id: string;
  branch_point_panel: number;
  divergence_reason: string;
  created_at?: string;
}

export interface MultiverseEntropyResult {
  branchCount: number;
  entropyScore: number;
  divergenceComplexity: "LOW" | "MODERATE" | "HIGH_DIVERGENCE" | "SINGULARITY_CHAOS";
}

/**
 * Retrieves all timeline branches and divergence events for a project.
 */
export async function getProjectTimelines(
  projectId: string
): Promise<{ data: MultiverseTimeline[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("multiverse_timelines")
      .select("*, branch_events:timeline_branch_events(*)")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return { data: data as MultiverseTimeline[], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Calculates Shannon information entropy score based on timeline branching count.
 * Matches Blueprint 1: calculated_entropy := LN(branch_count + 1) * 1.442695
 */
export function calculateMultiverseEntropyScore(branchCount: number): MultiverseEntropyResult {
  const safeCount = Math.max(0, branchCount);
  if (safeCount === 0) {
    return {
      branchCount: 0,
      entropyScore: 0.0,
      divergenceComplexity: "LOW",
    };
  }

  const entropy = Math.log(safeCount + 1) * 1.442695;
  const rounded = Math.round(entropy * 100) / 100;

  let divergenceComplexity: "LOW" | "MODERATE" | "HIGH_DIVERGENCE" | "SINGULARITY_CHAOS" = "LOW";
  if (rounded > 4.0) divergenceComplexity = "SINGULARITY_CHAOS";
  else if (rounded > 2.5) divergenceComplexity = "HIGH_DIVERGENCE";
  else if (rounded > 1.0) divergenceComplexity = "MODERATE";

  return {
    branchCount: safeCount,
    entropyScore: rounded,
    divergenceComplexity,
  };
}

/**
 * Detects temporal continuity paradoxes between parent lore and child branch choices.
 */
export function detectTemporalParadox(
  coreCanonAttributes: Record<string, any>,
  divergentAttributes: Record<string, any>
): { hasParadox: boolean; conflicts: string[] } {
  const conflicts: string[] = [];

  for (const [key, val] of Object.entries(coreCanonAttributes)) {
    if (divergentAttributes[key] !== undefined && divergentAttributes[key] !== val) {
      if (key === "origin_species" || key === "core_birth_year") {
        conflicts.push(`Critical canon conflict on '${key}': cannot mutate '${val}' to '${divergentAttributes[key]}' without collapsing timeline.`);
      }
    }
  }

  return {
    hasParadox: conflicts.length > 0,
    conflicts,
  };
}

/**
 * Creates a new alternate multiverse timeline branch and logs the divergence point event.
 */
export async function createTimelineBranch(params: {
  projectId: string;
  branchPointPanel: number;
  divergenceReason: string;
  customTitle?: string;
}): Promise<{ data: { timeline: MultiverseTimeline; event: TimelineBranchEvent } | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const title =
      params.customTitle ||
      `Alternate Timeline: ${params.divergenceReason.slice(0, 32)}...`;

    const { data: timeline, error: timelineError } = await supabase
      .from("multiverse_timelines")
      .insert({
        project_id: params.projectId,
        timeline_title: title,
        entropy_score: 1.44,
      })
      .select()
      .single();

    if (timelineError) throw timelineError;

    const { data: event, error: eventError } = await supabase
      .from("timeline_branch_events")
      .insert({
        timeline_id: timeline.id,
        branch_point_panel: params.branchPointPanel,
        divergence_reason: params.divergenceReason,
      })
      .select()
      .single();

    if (eventError) throw eventError;

    return {
      data: {
        timeline: timeline as MultiverseTimeline,
        event: event as TimelineBranchEvent,
      },
      error: null,
    };
  } catch (err: any) {
    return { data: null, error: err };
  }
}
