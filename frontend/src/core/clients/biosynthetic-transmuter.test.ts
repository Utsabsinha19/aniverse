import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createTransmuteJob,
  getTransmuteJobs,
  synthesizeLightfieldManifest,
  estimateTransmutationTime,
} from "./biosynthetic-transmuter";

const mockInsert = vi.fn();
const mockSelect = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "biosynthetic_transmute_jobs") {
        return {
          insert: mockInsert,
          select: mockSelect,
        };
      }
      return {};
    },
  }),
}));

describe("Bio-Synthetic Transmuter Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a bio-synthetic transmutation job", async () => {
    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: "transmute-1",
            project_id: "proj-1",
            target_format: "LIGHTFIELD_8K",
            status: "PENDING",
            transmute_duration_seconds: 0.0,
          },
          error: null,
        }),
      }),
    });

    const res = await createTransmuteJob("proj-1", "LIGHTFIELD_8K");
    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("transmute-1");
    expect(res.data?.target_format).toBe("LIGHTFIELD_8K");
  });

  it("retrieves transmutation jobs for a project", async () => {
    mockSelect.mockReturnValue({
      eq: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({
          data: [
            {
              id: "transmute-1",
              project_id: "proj-1",
              target_format: "HOLOGRAPHIC_SPATIAL",
              status: "COMPLETED",
            },
          ],
          error: null,
        }),
      }),
    });

    const res = await getTransmuteJobs("proj-1");
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(1);
    expect(res.data?.[0].status).toBe("COMPLETED");
  });

  it("synthesizes accurate lightfield specs for 8K and holographic displays", () => {
    const manifest8k = synthesizeLightfieldManifest("LIGHTFIELD_8K");
    expect(manifest8k.angularViews).toBe(128);
    expect(manifest8k.spatialResolution).toBe("7680x4320");
    expect(manifest8k.targetDisplays[0]).toContain("Looking Glass");

    const manifestSpatial = synthesizeLightfieldManifest("HOLOGRAPHIC_SPATIAL");
    expect(manifestSpatial.angularViews).toBe(90);
    expect(manifestSpatial.targetDisplays).toContain("Apple Vision Pro");
  });

  it("estimates transmutation execution duration based on panel counts", () => {
    const duration8k = estimateTransmutationTime("LIGHTFIELD_8K", 10);
    expect(duration8k).toBe(18);

    const durationSpatial = estimateTransmutationTime("HOLOGRAPHIC_SPATIAL", 10);
    expect(durationSpatial).toBe(8);
  });
});
