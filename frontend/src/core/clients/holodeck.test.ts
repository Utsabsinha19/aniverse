import { describe, it, expect, vi } from "vitest";
import {
  calculateVolumetricRasterizationLayout,
  calculateSpatialAudioAcoustics,
  getVolumetricScenes,
  reconstruct4DVolumetricScene,
} from "./holodeck";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockResolvedValue({
      data: [
        {
          id: "holo-1",
          project_id: "proj-101",
          frame_index: 0,
          nerf_weights_url: "https://cdn.aniverse.io/holodeck/0_dnerf.bin",
          render_fps: 120,
        },
      ],
      error: null,
    }),
    insert: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "holo-new",
        project_id: "proj-101",
        frame_index: 1,
        nerf_weights_url: "https://cdn.aniverse.io/holodeck/1_dnerf.bin",
        render_fps: 120,
      },
      error: null,
    }),
  });

  return {
    createClient: () => ({
      from: mockFrom,
    }),
  };
});

describe("AniHolodeck 4K Client Engine", () => {
  it("calculates WebGPU volumetric buffer layout correctly", () => {
    const layout = calculateVolumetricRasterizationLayout(100000);
    expect(layout.voxelCount).toBe(100000);
    expect(layout.strideBytes).toBe(32);
    expect(layout.byteLength).toBe(3200000);
    expect(layout.densityOffset).toBe(12);
  });

  it("calculates binaural 3D spatial acoustics", () => {
    const acoustics = calculateSpatialAudioAcoustics([0, 1.6, 0], [2, 1.6, -2]);
    expect(acoustics.distance).toBeGreaterThan(0);
    expect(acoustics.attenuatedGain).toBeGreaterThan(0);
    expect(acoustics.attenuatedGain).toBeLessThanOrEqual(1.0);
    expect(acoustics.panStereo).toBeGreaterThan(0); // Panned right
  });

  it("fetches volumetric scenes for a project", async () => {
    const { data, error } = await getVolumetricScenes("proj-101");
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].render_fps).toBe(120);
  });

  it("reconstructs 4D volumetric scene frame", async () => {
    const { data, error } = await reconstruct4DVolumetricScene({
      projectId: "proj-101",
      frameIndex: 1,
    });
    expect(error).toBeNull();
    expect(data?.id).toBe("holo-new");
  });
});
