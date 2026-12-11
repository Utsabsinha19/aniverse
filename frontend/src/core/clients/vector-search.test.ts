import { describe, expect, it, vi, beforeEach } from "vitest";
import { semanticSearchAnime, hybridSearchAnime } from "./vector-search";

const mockRpc = vi.fn();

vi.mock("@/core/clients/supabase-server", () => ({
  createClient: () => ({
    rpc: (...args: any[]) => mockRpc(...args),
  }),
}));

vi.mock("@/core/clients/jikan", () => ({
  searchAnime: vi.fn().mockResolvedValue({
    data: [
      {
        mal_id: 1,
        title: "Cowboy Bebop",
        synopsis: "Space bounty hunter story",
        score: 8.75,
        images: {},
        genres: [{ name: "Action" }],
      },
    ],
  }),
}));

describe("Vector & Hybrid Search Client Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("hybridSearchAnime falls back to semantic/keyword search when embeddings are unavailable", async () => {
    const results = await hybridSearchAnime("space bounty hunters");
    expect(results).toBeDefined();
    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toBe("Cowboy Bebop");
    expect(results[0].source).toBe("semantic_fallback");
  });

  it("semanticSearchAnime falls back to Jikan keyword search when RPC fails or is unavailable", async () => {
    const results = await semanticSearchAnime("Cowboy");
    expect(results).toHaveLength(1);
    expect(results[0].mal_id).toBe(1);
    expect(results[0].source).toBe("keyword_fallback");
  });
});
