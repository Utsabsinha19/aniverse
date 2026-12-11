import { describe, it, expect, vi } from "vitest";
import { transcodeUniversalMediaFormat } from "./universal-transcoder";

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "user-creator-1" } },
      }),
    },
    from: vi.fn().mockImplementation((table: string) => {
      if (table === "manga_projects") {
        return {
          select: vi.fn().mockReturnThis(),
          match: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { id: "proj-1" },
            error: null,
          }),
        };
      }
      return {
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: {
            id: "out-transcoded",
            project_id: "proj-1",
            format_type: "MANGA_PDF",
            asset_url: "https://cdn.aniverse.io/outputs/proj-1/manga_pdf.bin",
          },
          error: null,
        }),
      };
    }),
  }),
}));

describe("Blueprint 2: Universal Transcoder Server Action", () => {
  it("transcodes requested media formats for project owner", async () => {
    const result = await transcodeUniversalMediaFormat("proj-1", [
      "MANGA_PDF",
      "VERTICAL_VIDEO_9_16",
    ]);
    expect(result.success).toBe(true);
    expect(result.outputs).toBeDefined();
    expect(result.outputs.length).toBeGreaterThan(0);
  });
});
