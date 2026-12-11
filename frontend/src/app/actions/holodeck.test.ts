import { describe, it, expect, vi } from "vitest";
import {
  reconstructVolumetricSceneAction,
  fetchVolumetricScenesAction,
} from "./holodeck";

vi.mock("@/core/clients/holodeck", () => ({
  reconstruct4DVolumetricScene: vi.fn().mockResolvedValue({
    data: {
      id: "scene-123",
      project_id: "p-1",
      frame_index: 0,
      render_fps: 120,
    },
    error: null,
  }),
  getVolumetricScenes: vi.fn().mockResolvedValue({
    data: [
      {
        id: "scene-123",
        project_id: "p-1",
        frame_index: 0,
        render_fps: 120,
      },
    ],
    error: null,
  }),
}));

describe("Holodeck Server Actions", () => {
  it("reconstructs volumetric scene from form data", async () => {
    const fd = new FormData();
    fd.append("projectId", "p-1");
    fd.append("frameIndex", "0");

    const res = await reconstructVolumetricSceneAction(fd);
    expect(res.success).toBe(true);
    expect(res.scene?.id).toBe("scene-123");
  });

  it("fails if projectId is missing", async () => {
    const fd = new FormData();
    const res = await reconstructVolumetricSceneAction(fd);
    expect(res.success).toBe(false);
    expect(res.error).toBe("Project ID is required");
  });

  it("fetches volumetric scenes", async () => {
    const res = await fetchVolumetricScenesAction("p-1");
    expect(res.success).toBe(true);
    expect(res.scenes).toHaveLength(1);
  });
});
