import { describe, it, expect, vi } from "vitest";
import {
  getSpatialWorldSplats,
  createSpatialWorldSplat,
  parseGaussianSplatMetadata,
  calculateWebGpuSplatBufferLayout,
} from "./gaussian-splat";

vi.mock("./supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
        order: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
      }),
    }),
  })),
}));

describe("AniWorld Engine 3D Gaussian Splatting Client", () => {
  it("should fetch spatial world splats with fallback data", async () => {
    const splats = await getSpatialWorldSplats();
    expect(splats.length).toBeGreaterThan(0);
    expect(splats[0].splat_ply_url).toBeDefined();
  });

  it("should create a new 3D world splat for a manga panel", async () => {
    const splat = await createSpatialWorldSplat({
      mangaPanelId: "panel-test-99",
      splatPlyUrl: "https://models.aniverse.io/splats/cyber_panel_99.ply",
      pointCount: 750000,
      environmentTheme: "NEON_DISTRICT",
    });

    expect(splat.id).toBeDefined();
    expect(splat.manga_panel_id).toBe("panel-test-99");
    expect(splat.point_count).toBe(750000);
  });

  it("should parse PLY point cloud header metadata", () => {
    const mockPlyHeader = `ply\nformat binary_little_endian 1.0\nelement vertex 650000\nproperty float x\nproperty float y\nproperty float z\nproperty float f_dc_0\nend_header\n`;
    const meta = parseGaussianSplatMetadata(mockPlyHeader);

    expect(meta.vertexCount).toBe(650000);
    expect(meta.hasSphericalHarmonics).toBe(true);
    expect(meta.byteSize).toBeGreaterThan(0);
  });

  it("should calculate WebGPU GPUBuffer memory allocation offsets", () => {
    const layout = calculateWebGpuSplatBufferLayout(100000);
    expect(layout.totalBytes).toBe(100000 * 32);
    expect(layout.positionByteOffset).toBe(0);
    expect(layout.scaleByteOffset).toBe(12);
    expect(layout.colorByteOffset).toBe(24);
  });
});
