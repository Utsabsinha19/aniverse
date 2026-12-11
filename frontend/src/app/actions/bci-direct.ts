"use server";

import {
  recordBciNeuralStream,
  getRecentNeuralStreams,
  BciNeuralStreamRecord,
  extractEegSpectralFeatures,
  computeCognitiveSceneAdaptation,
  CognitiveAdaptationResult,
} from "@/core/clients/bci-direct";

export async function recordBciMetricsAction(formData: FormData): Promise<{
  success: boolean;
  record?: BciNeuralStreamRecord;
  adaptation?: CognitiveAdaptationResult;
  error?: string;
}> {
  try {
    const userId = formData.get("userId") as string;
    const valenceStr = formData.get("valenceScore") as string;
    const loadStr = formData.get("cognitiveLoad") as string;
    const focusStr = formData.get("focusAttention") as string;

    if (!userId) {
      return { success: false, error: "User ID is required" };
    }

    const valence = parseFloat(valenceStr || "0");
    const cognitiveLoad = parseFloat(loadStr || "0.5");
    const focusAttention = parseFloat(focusStr || "0.5");

    const { data, error } = await recordBciNeuralStream({
      userId,
      valenceScore: valence,
      cognitiveLoad,
      focusAttention,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to record neural stream" };
    }

    const adaptation = computeCognitiveSceneAdaptation(valence, cognitiveLoad, focusAttention);

    return {
      success: true,
      record: data,
      adaptation,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Internal server error" };
  }
}

export async function fetchBciStreamsAction(userId: string): Promise<{
  success: boolean;
  streams?: BciNeuralStreamRecord[];
  error?: string;
}> {
  try {
    if (!userId) return { success: false, error: "User ID is required" };
    const { data, error } = await getRecentNeuralStreams(userId);
    if (error) return { success: false, error: error.message };
    return { success: true, streams: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
