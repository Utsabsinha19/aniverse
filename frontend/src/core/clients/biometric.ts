import { createClient } from "./supabase";

export interface AdaptedSceneParams {
  ostVolumeMultiplier: number; // 0.5 to 1.5
  colorWarmthKelvin: number; // 4500K to 7500K
  contrastBoost: number; // 1.0 to 1.3
  pacingCutSpeedMultiplier: number; // 0.8 to 1.3
  dialogueBoostDb: number; // 0 to 6 dB
  recommendedMood: "ADRENALINE_COMBAT" | "EMOTIONAL_FOCUS" | "CALM_EXPLORATION";
}

export interface BiometricSessionLog {
  id: string;
  user_id: string;
  session_id: string;
  avg_heart_rate: number;
  focus_index: number; // 0.0 to 1.0
  adapted_scene_params: AdaptedSceneParams;
  recorded_at: string;
}

const memoryLogs: BiometricSessionLog[] = [];

/**
 * Calculates real-time playback scene adaptation based on biometric indicators.
 */
export function calculateBiometricSceneAdaptation(
  heartRate: number,
  focusIndex: number
): AdaptedSceneParams {
  if (heartRate > 95) {
    // High tension / excitement state
    return {
      ostVolumeMultiplier: 1.25,
      colorWarmthKelvin: 5200,
      contrastBoost: 1.15,
      pacingCutSpeedMultiplier: 1.2,
      dialogueBoostDb: 1.5,
      recommendedMood: "ADRENALINE_COMBAT",
    };
  } else if (focusIndex < 0.4) {
    // Viewer is fatigued or drifting
    return {
      ostVolumeMultiplier: 0.85,
      colorWarmthKelvin: 6500,
      contrastBoost: 1.05,
      pacingCutSpeedMultiplier: 0.9,
      dialogueBoostDb: 4.0, // Bring vocal clarity up
      recommendedMood: "EMOTIONAL_FOCUS",
    };
  }

  // Balanced flow state
  return {
    ostVolumeMultiplier: 1.0,
    colorWarmthKelvin: 6000,
    contrastBoost: 1.0,
    pacingCutSpeedMultiplier: 1.0,
    dialogueBoostDb: 0.0,
    recommendedMood: "CALM_EXPLORATION",
  };
}

/**
 * Logs a biometric session entry into public.biometric_session_logs.
 */
export async function logBiometricSession(params: {
  userId: string;
  sessionId: string;
  heartRate: number;
  focusIndex: number;
}): Promise<BiometricSessionLog> {
  const supabase = createClient();

  const adaptedParams = calculateBiometricSceneAdaptation(
    params.heartRate,
    params.focusIndex
  );

  const record: BiometricSessionLog = {
    id: `bci-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    user_id: params.userId,
    session_id: params.sessionId,
    avg_heart_rate: params.heartRate,
    focus_index: params.focusIndex,
    adapted_scene_params: adaptedParams,
    recorded_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("biometric_session_logs")
        .insert({
          user_id: params.userId,
          session_id: params.sessionId,
          avg_heart_rate: params.heartRate,
          focus_index: params.focusIndex,
          adapted_scene_params: adaptedParams,
        })
        .select()
        .single();

      if (!error && data) {
        return {
          ...record,
          id: data.id,
          recorded_at: data.recorded_at,
        };
      }
    } catch {
      // Fallback
    }
  }

  memoryLogs.unshift(record);
  return record;
}

/**
 * Retrieves past biometric session history for a user.
 */
export async function getBiometricSessions(
  userId: string
): Promise<BiometricSessionLog[]> {
  const supabase = createClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("biometric_session_logs")
        .select("*")
        .eq("user_id", userId)
        .order("recorded_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return data as BiometricSessionLog[];
      }
    } catch {
      // Fallback
    }
  }

  return memoryLogs.filter((l) => l.user_id === userId);
}
