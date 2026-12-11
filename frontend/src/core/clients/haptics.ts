/**
 * AniVerse V21 — AniTouch Haptics Client
 * Bio-Digital Neural Haptic Feedback, tactile pattern synthesis, and WebHaptics multi-device synchronization.
 */

import { createClient } from "./supabase";

export type HapticPatternCode =
  | "SWORD_PARRY"
  | "RAINFALL"
  | "AURA_SURGE"
  | "SONIC_SHOCKWAVE"
  | "HEARTBEAT_PULSE";

export interface HapticTelemetryRecord {
  id: string;
  user_id: string;
  tactile_pattern_code: HapticPatternCode;
  intensity_level: number;
  duration_ms: number;
  created_at?: string;
}

export interface TactilePulseSpec {
  patternCode: HapticPatternCode;
  vibrationSequenceMs: number[];
  frequencyHz: number;
  intensity: number; // 0.0 - 1.0
  description: string;
}

/**
 * Records a tactile haptic stream event to the database.
 */
export async function recordHapticTelemetry(params: {
  userId: string;
  patternCode: HapticPatternCode;
  intensity?: number;
  durationMs?: number;
}): Promise<{ data: HapticTelemetryRecord | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const payload = {
      user_id: params.userId,
      tactile_pattern_code: params.patternCode,
      intensity_level: Math.min(1.0, Math.max(0.1, params.intensity || 1.0)),
      duration_ms: params.durationMs || 150,
    };

    const { data, error } = await supabase
      .from("haptic_telemetry_streams")
      .insert(payload)
      .select()
      .single();

    if (error) throw error;
    return { data: data as HapticTelemetryRecord, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Retrieves recent haptic telemetry records for a user.
 */
export async function getRecentHapticStreams(
  userId: string
): Promise<{ data: HapticTelemetryRecord[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("haptic_telemetry_streams")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(15);

    if (error) throw error;
    return { data: data as HapticTelemetryRecord[], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Synthesizes a standardized tactile vibration pattern for navigator.vibrate or VR haptic vests.
 */
export function synthesizeHapticPattern(
  patternCode: HapticPatternCode,
  intensityScale: number = 1.0
): TactilePulseSpec {
  const intensity = Math.min(1.0, Math.max(0.1, intensityScale));

  switch (patternCode) {
    case "SWORD_PARRY":
      return {
        patternCode,
        vibrationSequenceMs: [15, 30, 80],
        frequencyHz: 280,
        intensity,
        description: "Sharp metallic clash with high-frequency micro-recoil",
      };
    case "RAINFALL":
      return {
        patternCode,
        vibrationSequenceMs: [10, 50, 10, 60, 10, 40],
        frequencyHz: 80,
        intensity: intensity * 0.4,
        description: "Gentle ambient droplet pitter-patter across palm actuators",
      };
    case "AURA_SURGE":
      return {
        patternCode,
        vibrationSequenceMs: [40, 20, 70, 20, 120],
        frequencyHz: 160,
        intensity,
        description: "Building energy resonance escalating into a climax release",
      };
    case "SONIC_SHOCKWAVE":
      return {
        patternCode,
        vibrationSequenceMs: [200, 50, 100],
        frequencyHz: 45,
        intensity,
        description: "Deep subsonic rumble shaking primary torso actuators",
      };
    case "HEARTBEAT_PULSE":
      return {
        patternCode,
        vibrationSequenceMs: [60, 80, 60],
        frequencyHz: 120,
        intensity: intensity * 0.7,
        description: "Rhythmic cardiovascular pulse reflecting character tension",
      };
  }
}
