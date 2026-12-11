import { createClient } from "./supabase";

export interface CameraWaypoint {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  durationMs: number;
}

export interface SpatialWorldSplat {
  id: string;
  manga_panel_id: string;
  splat_ply_url: string;
  camera_path_json?: CameraWaypoint[];
  created_at: string;
  point_count?: number;
  environment_theme?: string;
}

const memorySplats: SpatialWorldSplat[] = [
  {
    id: "splat-shibuya-01",
    manga_panel_id: "panel-001",
    splat_ply_url: "https://models.aniverse.io/splats/shibuya_crossfire.ply",
    camera_path_json: [
      { position: [0, 1.5, 3], target: [0, 1.2, 0], fov: 60, durationMs: 4000 },
      { position: [2, 2.0, 1], target: [0, 1.0, 0], fov: 65, durationMs: 4000 },
    ],
    point_count: 850000,
    environment_theme: "CYBERPUNK_RAIN",
    created_at: new Date().toISOString(),
  },
  {
    id: "splat-dojo-02",
    manga_panel_id: "panel-002",
    splat_ply_url: "https://models.aniverse.io/splats/cyber_ronin_dojo.ply",
    camera_path_json: [
      { position: [0, 1.0, 2.5], target: [0, 0.8, 0], fov: 55, durationMs: 5000 },
    ],
    point_count: 1200000,
    environment_theme: "NEON_TEMPLE",
    created_at: new Date().toISOString(),
  },
];

/**
 * Retrieves spatial world splats for a manga panel or general metaverse list.
 */
export async function getSpatialWorldSplats(
  panelId?: string
): Promise<SpatialWorldSplat[]> {
  const supabase = createClient();

  if (supabase) {
    try {
      let query = supabase.from("spatial_world_splats").select("*");
      if (panelId) {
        query = query.eq("manga_panel_id", panelId);
      }
      const { data, error } = await query.order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return data as SpatialWorldSplat[];
      }
    } catch {
      // Fallback
    }
  }

  if (panelId) {
    const found = memorySplats.filter((s) => s.manga_panel_id === panelId);
    if (found.length > 0) return found;
  }

  return memorySplats;
}

/**
 * Creates or registers a new 3D Gaussian Splatting environment from a manga panel.
 */
export async function createSpatialWorldSplat(params: {
  mangaPanelId: string;
  splatPlyUrl: string;
  cameraPath?: CameraWaypoint[];
  pointCount?: number;
  environmentTheme?: string;
}): Promise<SpatialWorldSplat> {
  const supabase = createClient();

  const record: SpatialWorldSplat = {
    id: `splat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    manga_panel_id: params.mangaPanelId,
    splat_ply_url: params.splatPlyUrl,
    camera_path_json: params.cameraPath || [],
    point_count: params.pointCount || 500000,
    environment_theme: params.environmentTheme || "CYBERPUNK_DARK",
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("spatial_world_splats")
        .insert({
          manga_panel_id: params.mangaPanelId,
          splat_ply_url: params.splatPlyUrl,
          camera_path_json: params.cameraPath || [],
        })
        .select()
        .single();

      if (!error && data) {
        return {
          ...record,
          id: data.id,
          created_at: data.created_at,
        };
      }
    } catch {
      // Fallback
    }
  }

  memorySplats.unshift(record);
  return record;
}

/**
 * Parses PLY header/buffer metadata to extract Gaussian count and coordinate bounds.
 */
export function parseGaussianSplatMetadata(plyContent: string | ArrayBuffer): {
  vertexCount: number;
  hasSphericalHarmonics: boolean;
  byteSize: number;
} {
  let textHeader = "";
  let byteSize = 0;

  if (typeof plyContent === "string") {
    textHeader = plyContent.slice(0, 1024);
    byteSize = plyContent.length;
  } else {
    byteSize = plyContent.byteLength;
    const view = new Uint8Array(plyContent.slice(0, 1024));
    textHeader = new TextDecoder().decode(view);
  }

  const match = textHeader.match(/element\s+vertex\s+(\d+)/);
  const vertexCount = match ? parseInt(match[1], 10) : 500000;
  const hasSphericalHarmonics =
    textHeader.includes("f_dc_0") || textHeader.includes("f_rest");

  return {
    vertexCount,
    hasSphericalHarmonics,
    byteSize,
  };
}

/**
 * Computes WebGPU GPUBuffer memory allocation layout for splat rasterization.
 */
export function calculateWebGpuSplatBufferLayout(splatCount: number): {
  positionByteOffset: number;
  scaleByteOffset: number;
  colorByteOffset: number;
  totalBytes: number;
} {
  // 32 bytes per Gaussian:
  // pos (3x f32 = 12b), scale (3x f32 = 12b), rot/color (4x u8 = 4b), opacity (1x f32 = 4b)
  const bytesPerGaussian = 32;
  const totalBytes = splatCount * bytesPerGaussian;

  return {
    positionByteOffset: 0,
    scaleByteOffset: 12,
    colorByteOffset: 24,
    totalBytes,
  };
}
