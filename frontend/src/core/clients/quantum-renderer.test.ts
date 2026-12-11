import { describe, it, expect, vi } from "vitest";
import {
  calculateCelShadedLighting,
  estimateRenderLatency,
  compileNeuralShader,
  getNeuralRenderCaches,
} from "./quantum-renderer";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockResolvedValue({
      data: [
        {
          id: "cache-1",
          scene_id: "scene-1",
          shader_binary_url: "https://cdn.aniverse.io/shaders/scene-1_webgpu.spv",
          gpu_architecture: "WebGPU-Generic",
          render_latency_ms: 7.2,
        },
      ],
      error: null,
    }),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "cache-new",
        scene_id: "scene-1",
        shader_binary_url: "https://cdn.aniverse.io/shaders/scene-1_apple-m3.spv",
        gpu_architecture: "Apple-M3",
        render_latency_ms: 6.8,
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

describe("AniQuantum Neural Renderer Client", () => {
  it("calculates discrete anime cel-shaded lighting bands", () => {
    const lighting = calculateCelShadedLighting([0, 0, 1], [0, 0, 1], 3);
    expect(lighting.intensity).toBeGreaterThan(0.5);
    expect(lighting.quantizedBand).toBeGreaterThanOrEqual(0);
    expect(lighting.rimLightIntensity).toBeDefined();
  });

  it("estimates sub-10ms render latency based on voxel count and tier", () => {
    const highTier = estimateRenderLatency(100000, "HIGH");
    expect(highTier).toBeLessThan(10.0);
    expect(highTier).toBeGreaterThan(0);

    const mobileTier = estimateRenderLatency(100000, "MOBILE");
    expect(mobileTier).toBeGreaterThan(highTier);
  });

  it("compiles neural shader cache entry", async () => {
    const { data, error } = await compileNeuralShader({
      sceneId: "scene-1",
      gpuArchitecture: "Apple-M3",
    });
    expect(error).toBeNull();
    expect(data?.id).toBe("cache-new");
    expect(data?.render_latency_ms).toBeLessThan(10.0);
  });

  it("retrieves neural render caches for a scene", async () => {
    const { data, error } = await getNeuralRenderCaches("scene-1");
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].gpu_architecture).toBe("WebGPU-Generic");
  });
});
