"use server";

import {
  recordHapticTelemetry,
  getRecentHapticStreams,
  synthesizeHapticPattern,
  HapticPatternCode,
  HapticTelemetryRecord,
  TactilePulseSpec,
} from "@/core/clients/haptics";

export async function recordHapticPatternAction(
  formData: FormData
): Promise<{
  success: boolean;
  pulse?: TactilePulseSpec;
  record?: HapticTelemetryRecord;
  error?: string;
}> {
  try {
    const userId = formData.get("userId") as string;
    const patternCode = (formData.get("patternCode") as HapticPatternCode) || "SWORD_PARRY";
    const intensityStr = formData.get("intensity") as string;
    const durationStr = formData.get("durationMs") as string;

    if (!userId) {
      return { success: false, error: "User ID is required" };
    }

    const intensity = intensityStr ? parseFloat(intensityStr) : 1.0;
    const durationMs = durationStr ? parseInt(durationStr, 10) : 150;

    const pulse = synthesizeHapticPattern(patternCode, intensity);

    const { data, error } = await recordHapticTelemetry({
      userId,
      patternCode,
      intensity,
      durationMs,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return {
      success: true,
      pulse,
      record: data || undefined,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Internal server error" };
  }
}

export async function fetchUserHapticStreamsAction(
  userId: string
): Promise<{
  success: boolean;
  streams?: HapticTelemetryRecord[];
  error?: string;
}> {
  try {
    if (!userId) return { success: false, error: "User ID is required" };
    const { data, error } = await getRecentHapticStreams(userId);
    if (error) return { success: false, error: error.message };
    return { success: true, streams: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
