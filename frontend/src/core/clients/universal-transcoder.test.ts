import { describe, it, expect, vi } from "vitest";
import {
  calculateVerticalCropCoordinates,
  getUniversalMediaOutputs,
  transcodeMediaFormats,
} from "./universal-transcoder";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockResolvedValue({
      data: [
        {
          id: "out-1",
          project_id: "p-1",
          format_type: "MANGA_PDF",
          asset_url: "https://cdn.aniverse.io/outputs/p-1/manga_pdf.bin",
        },
      ],
      error: null,
    }),
    insert: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "out-new",
        project_id: "p-1",
        format_type: "VERTICAL_VIDEO_9_16",
        asset_url: "https://cdn.aniverse.io/outputs/p-1/vertical_video_9_16.bin",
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

describe("AniTranscode Universal AI Client", () => {
  it("calculates 9:16 vertical crop window correctly", () => {
    // 1920x1080 source video
    const crop = calculateVerticalCropCoordinates(1920, 1080, 0.5);
    expect(crop.aspectRatio).toBe("9:16");
    expect(crop.cropHeight).toBe(1080);
    expect(crop.cropWidth).toBe(Math.round(1080 * (9 / 16))); // 608px
    expect(crop.cropX).toBeGreaterThan(0);
    expect(crop.cropX + crop.cropWidth).toBeLessThanOrEqual(1920);
  });

  it("fetches universal media outputs for project", async () => {
    const { data, error } = await getUniversalMediaOutputs("p-1");
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].format_type).toBe("MANGA_PDF");
  });

  it("transcodes media formats", async () => {
    const { data, error } = await transcodeMediaFormats("p-1", ["VERTICAL_VIDEO_9_16"]);
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].format_type).toBe("VERTICAL_VIDEO_9_16");
  });
});
