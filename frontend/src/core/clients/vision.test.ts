import { describe, expect, it, vi, beforeEach } from "vitest";
import { searchVisualScene } from "./vision";

const mockRpc = vi.fn();

vi.mock("@/core/clients/supabase", () => ({
  createClient: () => ({
    rpc: (...args: any[]) => mockRpc(...args),
  }),
}));

describe("AniVerse Vision Client Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns matched anime scene from sample database when given string query", async () => {
    const results = await searchVisualScene("Titan");
    expect(results).toHaveLength(3);
    expect(results[0].anime_title).toBe("Attack on Titan");
    expect(results[0].episode_number).toBe(1);
    expect(results[0].similarity).toBeGreaterThan(90);
    expect(results[0].timestamp_formatted).toBe("14:24");
  });

  it("calls match_anime_frame_embedding RPC when provided a 512d vector", async () => {
    const fakeVector = new Array(512).fill(0.1);
    mockRpc.mockResolvedValue({
      data: [
        {
          mal_id: 16498,
          title: "Attack on Titan",
          episode_number: 1,
          timestamp_seconds: 864,
          image_url: "https://example.com/frame.jpg",
          similarity: 0.942,
        },
      ],
      error: null,
    });

    const results = await searchVisualScene(fakeVector);
    expect(results).toHaveLength(1);
    expect(results[0].mal_id).toBe(16498);
    expect(results[0].similarity).toBe(94.2);
  });
});
