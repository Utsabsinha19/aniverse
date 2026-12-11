"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  getProjectSwarms,
  autotuneEpisodePacing,
  SelfReplicatingIpSwarm,
  SwarmPacingTuning,
} from "@/core/clients/swarm-replicator";

/**
 * Blueprint 2: Next.js 14 Server Action for Swarm Replicator
 */
export async function triggerSwarmReplication(
  parentMangaId: string,
  targetLocale: string
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const { data: swarm, error } = await supabase
    .from("self_replicating_ip_swarms")
    .insert({
      parent_manga_id: parentMangaId,
      swarm_name: `AutoSwarm-${parentMangaId.substring(0, 8)}-${targetLocale}`,
      regional_locale: targetLocale,
      biometric_engagement_score: 0.92,
    })
    .select()
    .single();

  if (error) throw error;

  try {
    revalidateTag(`swarm-replication-${parentMangaId}`);
  } catch {
    // Graceful fallback outside Next.js tag cache
  }

  return { success: true, swarmId: swarm.id };
}

export async function autotuneSwarmAction(
  swarmId: string,
  hrvVariabilityMs: number = 45,
  gazeDropoffRate: number = 0.15
): Promise<{
  success: boolean;
  tuning?: SwarmPacingTuning;
  error?: string;
}> {
  try {
    const tuning = autotuneEpisodePacing(hrvVariabilityMs, gazeDropoffRate);
    return { success: true, tuning };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to autotune swarm" };
  }
}

export async function fetchProjectSwarmsAction(
  parentMangaId: string
): Promise<{
  success: boolean;
  swarms?: SelfReplicatingIpSwarm[];
  error?: string;
}> {
  try {
    if (!parentMangaId) return { success: false, error: "Parent manga ID is required" };
    const { data, error } = await getProjectSwarms(parentMangaId);
    if (error) return { success: false, error: error.message };
    return { success: true, swarms: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch project swarms" };
  }
}
