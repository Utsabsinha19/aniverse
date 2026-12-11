"use server";

import {
  evaluateModelQualityBenchmark,
  generateFineTuningAdvice,
  ModelBenchmarkMetrics,
  FineTuningRecommendation,
} from "@/core/clients/self-evolve";

export async function runModelBenchmarkAction(
  formData: FormData
): Promise<{
  success: boolean;
  benchmark?: ModelBenchmarkMetrics;
  recommendation?: FineTuningRecommendation;
  error?: string;
}> {
  try {
    const panelScore = parseFloat((formData.get("panelArtQuality") as string) || "0.85");
    const voiceScore = parseFloat((formData.get("voiceDubNaturalness") as string) || "0.82");
    const motionScore = parseFloat((formData.get("motionSmoothness") as string) || "0.88");
    const retentionScore = parseFloat((formData.get("audienceRetentionRate") as string) || "0.79");

    const benchmark = evaluateModelQualityBenchmark(
      panelScore,
      voiceScore,
      motionScore,
      retentionScore
    );

    const recommendation = generateFineTuningAdvice(benchmark);

    return {
      success: true,
      benchmark,
      recommendation,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to run model benchmark" };
  }
}
