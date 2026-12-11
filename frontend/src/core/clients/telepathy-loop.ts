/**
 * AniVerse V23 — AniTelepathy Bio-Loop Client
 * Omnipresent Bio-Neural Synthetic Telepathy Loop, EEG/fNIRS thought intent decoding,
 * and zero-touch thought-to-visual prompt synthesis.
 */

import { createClient } from "./supabase";

export interface SyntheticTelepathySession {
  id: string;
  user_id: string;
  session_token: string;
  thought_intent_summary?: string | null;
  cognitive_clarity_score: number; // 0.00 - 1.00 (threshold >= 0.80 for auto-dispatch)
  decoded_visual_prompt?: string | null;
  created_at?: string;
}

export interface NeuralBrainwaveBands {
  alphaHz: number; // 8 - 12 Hz (Relaxed focus / creative imagery)
  betaHz: number;  // 13 - 30 Hz (Active cognitive processing / narrative intent)
  gammaHz: number; // 30 - 100 Hz (High-level information binding / emotional surge)
  signalToNoiseRatio: number; // 0.0 - 1.0
}

export interface DecodedThoughtResult {
  thoughtIntentSummary: string;
  decodedVisualPrompt: string;
  cognitiveClarityScore: number;
  autoDispatchEligible: boolean;
}

/**
 * Decodes raw multi-band EEG/fNIRS neural telemetry into semantic thought intents and visual prompts.
 */
export function decodeNeuralThoughtIntent(
  bands: NeuralBrainwaveBands,
  mentalContext: string = "anime_creation"
): DecodedThoughtResult {
  // Clarity is heavily influenced by creative alpha and gamma binding with high SNR
  const rawClarity = ((bands.alphaHz * 0.3 + bands.gammaHz * 0.5) / 30) * bands.signalToNoiseRatio;
  const cognitiveClarityScore = Math.min(1.0, Math.max(0.2, Math.round(rawClarity * 100) / 100));

  let thoughtIntentSummary = "Sub-vocalized character motion and emotional surge";
  let decodedVisualPrompt = "A futuristic cyber-shinobi dashing across neon skyscraper rooftops in midnight rain";

  if (bands.gammaHz > 45) {
    thoughtIntentSummary = "High-energy battle sequence with divine aura explosion";
    decodedVisualPrompt = "Dynamic cinematic shot, dual-blade warrior engulfed in azure plasma lightning, intense dramatic lighting, 8k anime keyframe";
  } else if (bands.alphaHz > 10) {
    thoughtIntentSummary = "Melancholic twilight scenery with cherry blossoms";
    decodedVisualPrompt = "Serene anime landscape, solitary wanderer beneath blooming sakura at dusk, warm atmospheric volumetric sunbeams, Makoto Shinkai style";
  }

  const autoDispatchEligible = cognitiveClarityScore >= 0.80;

  return {
    thoughtIntentSummary,
    decodedVisualPrompt,
    cognitiveClarityScore,
    autoDispatchEligible,
  };
}

/**
 * Records a synthetic telepathy session in the database.
 * If clarity score >= 0.80, the database trigger automatically dispatches to ai_agent_jobs.
 */
export async function createTelepathySession(params: {
  userId: string;
  thoughtIntentSummary: string;
  cognitiveClarityScore: number;
  decodedVisualPrompt: string;
}): Promise<{ data: SyntheticTelepathySession | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const sessionToken = `telepathy_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const { data, error } = await supabase
      .from("synthetic_telepathy_sessions")
      .insert({
        user_id: params.userId,
        session_token: sessionToken,
        thought_intent_summary: params.thoughtIntentSummary,
        cognitive_clarity_score: params.cognitiveClarityScore,
        decoded_visual_prompt: params.decodedVisualPrompt,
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
 * Retrieves past telepathy sessions for a user.
 */
export async function fetchUserTelepathySessions(
  userId: string
): Promise<{ data: SyntheticTelepathySession[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("synthetic_telepathy_sessions")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data || [], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}
