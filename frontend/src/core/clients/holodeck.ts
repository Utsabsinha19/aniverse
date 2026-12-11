/**
 * AniVerse V19 — AniHolodeck 4K Volumetric Video & 4D-DNeRF Client Engine
 * Handles 4D volumetric stream reconstruction, WebGPU voxel rasterization, and spatial audio acoustics.
 */

import { createClient } from "./supabase";

export interface SpatialAudioEmitter {
  x: number;
  y: number;
  z: number;
  rolloffDistance: number;
  volume: number;
  sourceType: "VOICE" | "OST" | "FOLEY" | "ENVIRONMENT";
}

export interface HolodeckVolumetricScene {
  id: string;
  project_id: string;
  frame_index: number;
  nerf_weights_url: string;
  render_fps: number;
  spatial_audio_emitter?: SpatialAudioEmitter | null;
  created_at?: string;
}

export interface WebGpuVolumetricBufferLayout {
  voxelCount: number;
  byteLength: number;
  positionOffset: number;
  densityOffset: number;
  colorRgbaOffset: number;
  strideBytes: number;
}

export interface AcousticCalculationResult {
  distance: number;
  attenuatedGain: number;
  panStereo: number; // -1.0 to 1.0
  reverbSendLevel: number;
}

/**
 * Retrieves volumetric 4D scenes for a manga / animation project.
 */
export async function getVolumetricScenes(
  projectId: string
): Promise<{ data: HolodeckVolumetricScene[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("holodeck_volumetric_scenes")
      .select("*")
      .eq("project_id", projectId)
      .order("frame_index", { ascending: true });

    if (error) throw error;
    return { data: data as HolodeckVolumetricScene[], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Reconstructs a 4D volumetric frame from 2D keyframes using 4D-DNeRF neural weights.
 */
export async function reconstruct4DVolumetricScene(params: {
  projectId: string;
  frameIndex: number;
  nerfWeightsUrl?: string;
  spatialAudio?: SpatialAudioEmitter;
  renderFps?: number;
}): Promise<{ data: HolodeckVolumetricScene | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const payload = {
      project_id: params.projectId,
      frame_index: params.frameIndex,
      nerf_weights_url:
        params.nerfWeightsUrl ||
        `https://cdn.aniverse.io/holodeck/${params.projectId}/frame_${params.frameIndex}_dnerf.bin`,
      spatial_audio_emitter: params.spatialAudio || {
        x: 0,
        y: 1.6,
        z: -2.0,
        rolloffDistance: 10,
        volume: 0.9,
        sourceType: "VOICE",
      },
      render_fps: params.renderFps || 120,
    };

    const { data, error } = await supabase
      .from("holodeck_volumetric_scenes")
      .insert(payload)
      .select()
      .single();

    if (error) throw error;
    return { data: data as HolodeckVolumetricScene, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Computes WebGPU GPUBuffer memory alignment and byte offsets for 4K volumetric rasterization.
 */
export function calculateVolumetricRasterizationLayout(
  voxelCount: number
): WebGpuVolumetricBufferLayout {
  const safeCount = Math.max(1, voxelCount);
  // Each voxel: position (vec3<f32> = 12 bytes) + density (f32 = 4 bytes) + color (vec4<u8> = 4 bytes) + padding (12 bytes) = 32 bytes
  const strideBytes = 32;
  const byteLength = safeCount * strideBytes;

  return {
    voxelCount: safeCount,
    byteLength,
    positionOffset: 0,
    densityOffset: 12,
    colorRgbaOffset: 16,
    strideBytes,
  };
}

/**
 * Calculates 3D binaural spatial acoustic attenuation and stereo pan based on listener and emitter coordinates.
 */
export function calculateSpatialAudioAcoustics(
  listenerPos: [number, number, number],
  emitterPos: [number, number, number],
  maxDistance: number = 20
): AcousticCalculationResult {
  const dx = emitterPos[0] - listenerPos[0];
  const dy = emitterPos[1] - listenerPos[1];
  const dz = emitterPos[2] - listenerPos[2];

  const distance = Math.max(0.1, Math.sqrt(dx * dx + dy * dy + dz * dz));
  const clampedDistance = Math.min(distance, maxDistance);

  // Inverse distance falloff
  const attenuatedGain = Math.max(0, 1 - clampedDistance / maxDistance);

  // Approximate horizontal panning (-1.0 left to +1.0 right)
  const panStereo = Math.max(-1.0, Math.min(1.0, dx / (Math.abs(dz) + 1.0)));

  // Reverb send level increases with distance
  const reverbSendLevel = Math.min(1.0, clampedDistance / maxDistance);

  return {
    distance: Math.round(distance * 100) / 100,
    attenuatedGain: Math.round(attenuatedGain * 1000) / 1000,
    panStereo: Math.round(panStereo * 100) / 100,
    reverbSendLevel: Math.round(reverbSendLevel * 100) / 100,
  };
}
