"use server";

import {
  auditOmnipresentSafety,
  evaluateCircuitBreakerState,
  recordOmnipresentAudit,
  CognitiveSafetyInspection,
  CircuitBreakerStatus,
} from "@/core/clients/aniguard-omnipresent";

export async function auditOmnipresentSafetyAction(
  formData: FormData
): Promise<{
  success: boolean;
  inspection?: CognitiveSafetyInspection;
  circuitBreaker?: CircuitBreakerStatus;
  error?: string;
}> {
  try {
    const sessionIntent = (formData.get("sessionIntent") as string) || "anime_scene_generation";
    const cognitiveLoad = parseFloat((formData.get("cognitiveLoad") as string) || "65");
    const failureCount = parseInt((formData.get("failureCount") as string) || "0", 10);

    const inspection = auditOmnipresentSafety(sessionIntent, cognitiveLoad);
    const circuitBreaker = evaluateCircuitBreakerState(failureCount);

    await recordOmnipresentAudit({
      category: "COGNITIVE_SAFETY_INSPECTION",
      safetyScore: inspection.overallSafetyRating,
      circuitBreakerActive: circuitBreaker.isTripped,
      details: {
        inspection,
        circuitBreaker,
      },
    });

    return {
      success: true,
      inspection,
      circuitBreaker,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to audit omnipresent safety" };
  }
}
