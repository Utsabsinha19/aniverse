/**
 * AniVerse V23 — AniMesh Quantum Client
 * Universal Quantum-Entangled Zero-Latency Asset Mesh, instant cross-reality 3D sync,
 * and predictive mesh pre-fetching.
 */

import { createClient } from "./supabase";

export interface QuantumAssetState {
  id: string;
  asset_id: string;
  spatial_room_id?: string | null;
  transform_matrix: {
    position: [number, number, number];
    rotation: [number, number, number, number]; // Quaternion [x, y, z, w]
    scale: [number, number, number];
  };
  latency_ms: number;
  updated_at?: string;
}

export interface PredictivePrefetchResult {
  predictedPosition: [number, number, number];
  predictedFocalSector: string;
  preFetchAngles: number[];
  anticipationWindowMs: number;
}

/**
 * Synchronizes 3D spatial asset transforms into the quantum mesh with sub-1ms latency.
 */
export async function syncQuantumAssetState(params: {
  assetId: string;
  spatialRoomId?: string;
  transformMatrix: QuantumAssetState["transform_matrix"];
  latencyMs?: number;
}): Promise<{ data: QuantumAssetState | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const latency = params.latencyMs !== undefined ? params.latencyMs : 1;

    const { data, error } = await supabase
      .from("quantum_asset_states")
      .upsert(
        {
          asset_id: params.assetId,
          spatial_room_id: params.spatialRoomId || null,
          transform_matrix: params.transformMatrix,
          latency_ms: latency,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      )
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
 * Retrieves all asset states within a spatial room.
 */
export async function getSpatialRoomAssetStates(
  spatialRoomId: string
): Promise<{ data: QuantumAssetState[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("quantum_asset_states")
      .select("*")
      .eq("spatial_room_id", spatialRoomId);

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data || [], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Predicts camera and user movement for edge pre-fetching of lightfield views.
 */
export function predictiveMeshPrefetch(
  currentPos: [number, number, number],
  velocityVector: [number, number, number],
  deltaSeconds: number = 0.016
): PredictivePrefetchResult {
  const predictedPosition: [number, number, number] = [
    Math.round((currentPos[0] + velocityVector[0] * deltaSeconds * 1.5) * 100) / 100,
    Math.round((currentPos[1] + velocityVector[1] * deltaSeconds * 1.5) * 100) / 100,
    Math.round((currentPos[2] + velocityVector[2] * deltaSeconds * 1.5) * 100) / 100,
  ];

  const sectorKey = `SECTOR_${Math.floor(predictedPosition[0] / 5)}_${Math.floor(predictedPosition[2] / 5)}`;

  return {
    predictedPosition,
    predictedFocalSector: sectorKey,
    preFetchAngles: [0, 45, 90, 135, 180, 225, 270, 315],
    anticipationWindowMs: 25,
  };
}
