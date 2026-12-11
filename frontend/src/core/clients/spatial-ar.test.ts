import { describe, it, expect, vi } from "vitest";
import {
  saveSpatialAnchor,
  getSpatialAnchors,
  calculateSpatialAudioPanner,
} from "./spatial-ar";

vi.mock("./supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
      }),
    }),
  })),
}));

describe("AniSpatial AR WebXR Client Engine", () => {
  const userId = "usr-spatial-tester";

  it("should save and retrieve persistent WebXR AR spatial anchors", async () => {
    const anchor = await saveSpatialAnchor({
      userId,
      roomLabel: "Studio Office Table",
      transform: {
        position: [0.2, -0.1, -1.5],
        rotation: [0, 0, 0, 1],
        scale: [1, 1, 1],
      },
      deviceProfile: "VISION_PRO",
    });

    expect(anchor.id).toBeDefined();
    expect(anchor.room_label).toBe("Studio Office Table");
    expect(anchor.device_profile).toBe("VISION_PRO");

    const anchors = await getSpatialAnchors(userId);
    expect(anchors.some((a) => a.id === anchor.id)).toBe(true);
  });

  it("should calculate 3D directional spatial audio panner parameters", () => {
    const panner = calculateSpatialAudioPanner([0, 0, 0], [2, 0, 2]);
    expect(panner.panX).toBe(2);
    expect(panner.panZ).toBe(2);
    expect(panner.distance).toBeCloseTo(2.83, 1);
  });
});
