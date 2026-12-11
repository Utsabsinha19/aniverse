"use server";

import { revalidateTag } from "next/cache";
import {
  createSpatialWorldSplat,
  getSpatialWorldSplats,
  type SpatialWorldSplat,
  type CameraWaypoint,
} from "@/core/clients/gaussian-splat";

export async function createWorldSplatAction(params: {
  mangaPanelId: string;
  splatPlyUrl: string;
  cameraPath?: CameraWaypoint[];
  pointCount?: number;
  environmentTheme?: string;
}): Promise<{ success: boolean; splat?: SpatialWorldSplat; error?: string }> {
  try {
    if (!params.mangaPanelId || !params.splatPlyUrl) {
      return { success: false, error: "mangaPanelId and splatPlyUrl are required" };
    }

    const splat = await createSpatialWorldSplat(params);

    try {
      revalidateTag(`world-splats-${params.mangaPanelId}`);
    } catch {
      // Revalidation warning
    }

    return { success: true, splat };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to create world splat" };
  }
}

export async function getWorldSplatsAction(
  panelId?: string
): Promise<SpatialWorldSplat[]> {
  return await getSpatialWorldSplats(panelId);
}
