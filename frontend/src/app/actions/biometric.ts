"use server";

import { revalidateTag } from "next/cache";
import { getUser } from "@/core/clients/supabase-server";
import {
  logBiometricSession,
  getBiometricSessions,
  calculateBiometricSceneAdaptation,
  type BiometricSessionLog,
  type AdaptedSceneParams,
} from "@/core/clients/biometric";

export async function logBiometricSessionAction(params: {
  sessionId: string;
  heartRate: number;
  focusIndex: number;
}): Promise<{ success: boolean; log?: BiometricSessionLog; error?: string }> {
  try {
    const user = await getUser();
    const userId = user?.id || "usr-demo-01";

    const log = await logBiometricSession({
      userId,
      sessionId: params.sessionId,
      heartRate: params.heartRate,
      focusIndex: params.focusIndex,
    });

    try {
      revalidateTag(`biometric-${userId}`);
    } catch {
      // Revalidation warning
    }

    return { success: true, log };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to log biometric session" };
  }
}

export async function getBiometricSessionsAction(): Promise<BiometricSessionLog[]> {
  const user = await getUser();
  const userId = user?.id || "usr-demo-01";
  return await getBiometricSessions(userId);
}

export async function getBiometricAdaptationAction(
  heartRate: number,
  focusIndex: number
): Promise<AdaptedSceneParams> {
  return calculateBiometricSceneAdaptation(heartRate, focusIndex);
}
