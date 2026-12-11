import { describe, it, expect, vi } from "vitest";
import {
  getBranchingNodes,
  createBranchingNode,
  getCreatorRoyalties,
  distributeRoyaltyPayment,
  getCreatorCoopTokens,
} from "./creator-coop";

vi.mock("./supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
          single: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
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

describe("AniCoop Studio Client Engine", () => {
  const mangaId = "proj-manga-test-01";
  const creatorId = "usr-creator-test";

  it("should create and retrieve community storyline branching nodes", async () => {
    const branch = await createBranchingNode({
      parentMangaId: mangaId,
      forkedByUserId: creatorId,
      branchName: "Neon Rebellion Alternate Ending",
      forkChapter: 3,
    });

    expect(branch.id).toBeDefined();
    expect(branch.branch_name).toBe("Neon Rebellion Alternate Ending");

    const branches = await getBranchingNodes(mangaId);
    expect(branches.some((b) => b.id === branch.id)).toBe(true);
  });

  it("should distribute creator royalties and dynamically update governance tokens", async () => {
    const initialTokens = await getCreatorCoopTokens(creatorId);

    const payment = await distributeRoyaltyPayment({
      creatorId,
      amountUsd: 50.0,
      mangaTitle: "Tokyo Cyber Samurai",
    });

    expect(payment.id).toBeDefined();
    expect(payment.amount_usd).toBe(50.0);
    expect(payment.status).toBe("PROCESSED");

    const royalties = await getCreatorRoyalties(creatorId);
    expect(royalties.some((r) => r.id === payment.id)).toBe(true);

    const updatedTokens = await getCreatorCoopTokens(creatorId);
    expect(updatedTokens.token_balance).toBeGreaterThan(initialTokens.token_balance);
  });
});
