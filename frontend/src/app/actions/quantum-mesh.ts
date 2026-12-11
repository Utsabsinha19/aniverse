"use server";

import {
  syncQuantumAssetState,
  getSpatialRoomAssetStates,
  predictiveMeshPrefetch,
  QuantumAssetState,
  PredictivePrefetchResult,
} from "@/core/clients/quantum-mesh";

export async function syncAssetStateAction(
  assetId: string,
  roomId: string,
  transformMatrix: QuantumAssetState["transform_matrix"],
  latencyMs: number = 1
): Promise<{
  success: boolean;
  state?: QuantumAssetState;
  prefetch?: PredictivePrefetchResult;
  error?: string;
}> {
  try {
    if (!assetId) return { success: false, error: "Asset ID is required" };

    const { data, error } = await syncQuantumAssetState({
      assetId,
      spatialRoomId: roomId,
      transformMatrix,
      latencyMs,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to sync asset state" };
    }

    const prefetch = predictiveMeshPrefetch(
      transformMatrix.position,
      [0.2, 0.0, 0.5],
      0.016
    );

    return {
      success: true,
      state: data,
      prefetch,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to sync asset state" };
  }
}

export async function fetchRoomAssetStatesAction(
  roomId: string
): Promise<{
  success: boolean;
  assets?: QuantumAssetState[];
  error?: string;
}> {
  try {
    if (!roomId) return { success: false, error: "Room ID is required" };
    const { data, error } = await getSpatialRoomAssetStates(roomId);
    if (error) return { success: false, error: error.message };
    return { success: true, assets: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch room assets" };
  }
}
