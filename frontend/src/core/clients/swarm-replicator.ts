/**
 * AniVerse V23 — AniSwarm Replicator Client
 * Autonomous Self-Replicating Media IP Swarms, franchise spin-off generation,
 * and closed-loop biometric HRV pacing optimization.
 */

import { createClient } from "./supabase";

export interface SelfReplicatingIpSwarm {
  id: string;
  parent_manga_id: string;
  swarm_name: string;
  regional_locale: string;
  generated_episodes_count: number;
  biometric_engagement_score: number;
  created_at?: string;
}

export interface SwarmPacingTuning {
  recommendedPacing: "ACCELERATE_ACTION" | "PROTRACT_DRAMA" | "BALANCED_CLIFFHANGER";
  soundtrackTempoBpm: number;
  cliffhangerDensityScore: number;
  targetCutIntervalSeconds: number;
}

export interface SwarmRoyaltyCalculation {
  totalEpisodes: number;
  grossRevenueUsd: number;
  originalAuthorRoyaltyUsd: number;
  swarmComputeCostUsd: number;
}

/**
 * Creates and deploys an autonomous self-replicating IP swarm.
 */
export async function createSwarmReplicator(params: {
  parentMangaId: string;
  regionalLocale: string;
  swarmName?: string;
  biometricScore?: number;
}): Promise<{ data: SelfReplicatingIpSwarm | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const name = params.swarmName || `AutoSwarm-${params.parentMangaId.substring(0, 8)}-${params.regionalLocale}`;

    const { data, error } = await supabase
      .from("self_replicating_ip_swarms")
      .insert({
        parent_manga_id: params.parentMangaId,
        swarm_name: name,
        regional_locale: params.regionalLocale,
        biometric_engagement_score: params.biometricScore || 0.92,
        generated_episodes_count: 1,
      })
      .select()
      .single();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Retrieves all active spin-off swarms spawned from a parent universe.
 */
export async function getProjectSwarms(
  parentMangaId: string
): Promise<{ data: SelfReplicatingIpSwarm[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("self_replicating_ip_swarms")
      .select("*")
      .eq("parent_manga_id", parentMangaId)
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data || [], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Autotunes narrative pacing based on audience heart rate variability (HRV) and gaze drop-off.
 */
export function autotuneEpisodePacing(
  hrvVariabilityMs: number, // Higher = more relaxed; Lower = high stress/anticipation
  gazeDropoffRate: number   // 0.0 - 1.0
): SwarmPacingTuning {
  if (gazeDropoffRate > 0.35 || hrvVariabilityMs > 65) {
    // Audience is getting bored or distracted: accelerate pacing!
    return {
      recommendedPacing: "ACCELERATE_ACTION",
      soundtrackTempoBpm: 148,
      cliffhangerDensityScore: 0.95,
      targetCutIntervalSeconds: 2.2,
    };
  } else if (hrvVariabilityMs < 30) {
    // Audience is over-stressed: allow emotional moments to linger
    return {
      recommendedPacing: "PROTRACT_DRAMA",
      soundtrackTempoBpm: 92,
      cliffhangerDensityScore: 0.60,
      targetCutIntervalSeconds: 4.8,
    };
  }

  return {
    recommendedPacing: "BALANCED_CLIFFHANGER",
    soundtrackTempoBpm: 120,
    cliffhangerDensityScore: 0.85,
    targetCutIntervalSeconds: 3.5,
  };
}

/**
 * Calculates programmatic micro-royalties due to original author from autonomous spin-offs.
 */
export function calculateSwarmMicroRoyalties(
  episodesCount: number,
  biometricScore: number,
  baseRatePerEpisode: number = 250.0
): SwarmRoyaltyCalculation {
  const gross = episodesCount * baseRatePerEpisode * (0.8 + biometricScore * 0.4);
  const authorRoyalty = gross * 0.40; // 40% direct to original creator
  const computeCost = gross * 0.25;   // 25% serverless GPU cluster

  return {
    totalEpisodes: episodesCount,
    grossRevenueUsd: Math.round(gross * 100) / 100,
    originalAuthorRoyaltyUsd: Math.round(authorRoyalty * 100) / 100,
    swarmComputeCostUsd: Math.round(computeCost * 100) / 100,
  };
}
