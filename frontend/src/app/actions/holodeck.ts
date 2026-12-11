"use server";

import {
  reconstruct4DVolumetricScene,
  getVolumetricScenes,
  HolodeckVolumetricScene,
} from "@/core/clients/holodeck";

export async function reconstructVolumetricSceneAction(formData: FormData): Promise<{
  success: boolean;
  scene?: HolodeckVolumetricScene;
  error?: string;
}> {
  try {
    const projectId = formData.get("projectId") as string;
    const frameIndexStr = formData.get("frameIndex") as string;
    const nerfWeightsUrl = (formData.get("nerfWeightsUrl") as string) || undefined;

    if (!projectId) {
      return { success: false, error: "Project ID is required" };
    }

    const frameIndex = parseInt(frameIndexStr || "0", 10);
    const { data, error } = await reconstruct4DVolumetricScene({
      projectId,
      frameIndex,
      nerfWeightsUrl,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to reconstruct scene" };
    }

    return { success: true, scene: data };
  } catch (err: any) {
    return { success: false, error: err.message || "Internal server error" };
  }
}

export async function fetchVolumetricScenesAction(projectId: string): Promise<{
  success: boolean;
  scenes?: HolodeckVolumetricScene[];
  error?: string;
}> {
  try {
    if (!projectId) {
      return { success: false, error: "Project ID is required" };
    }
    const { data, error } = await getVolumetricScenes(projectId);
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true, scenes: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
