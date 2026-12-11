import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  aggregateCommunityFeedback,
  recordFeedbackSignal,
  createShowrunnerSession,
  approveShowrunnerSession,
  getShowrunnerSessions,
} from "./showrunner";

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
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
          }),
        }),
      }),
    }),
    rpc: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
  })),
}));

describe("AniShowrunner AI Client Engine", () => {
  const mangaId = "test-manga-showrunner-01";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return default fallback consensus when no signals exist", async () => {
    const res = await aggregateCommunityFeedback("unknown-manga-id", 999);
    expect(res).toBeDefined();
    expect(res.branch_recommendation).toBe("CONTINUE_CANON_LINE");
    expect(res.avg_sentiment).toBe(3.5);
  });

  it("should ingest community feedback signals and dynamically compute consensus", async () => {
    // Record low sentiment signal
    await recordFeedbackSignal({
      mangaId,
      chapterNumber: 2,
      sentimentScore: 1.8,
      characterPopularity: { top_character: "Shadow Villain" },
    });

    const lowConsensus = await aggregateCommunityFeedback(mangaId, 2);
    expect(lowConsensus.avg_sentiment).toBeLessThan(2.5);
    expect(lowConsensus.branch_recommendation).toBe("ACTION_ESCALATION_REQUIRED");
    expect(lowConsensus.top_requested_character).toBe("Shadow Villain");
  });

  it("should compute CHARACTER_DEEP_DIVE when sentiment is high (>4.2)", async () => {
    const highMangaId = "high-manga-01";
    await recordFeedbackSignal({
      mangaId: highMangaId,
      chapterNumber: 1,
      sentimentScore: 4.8,
      characterPopularity: { top_character: "Makoto" },
    });

    const highConsensus = await aggregateCommunityFeedback(highMangaId, 1);
    expect(highConsensus.avg_sentiment).toBeGreaterThan(4.2);
    expect(highConsensus.branch_recommendation).toBe("CHARACTER_DEEP_DIVE");
  });

  it("should create an AI-proposed showrunner session and allow author approval", async () => {
    const session = await createShowrunnerSession({
      mangaId,
      proposedBranchTitle: "Escalated Confrontation with Shadow Syndicate",
      scriptRevisions: {
        recommendation: "ACTION_ESCALATION_REQUIRED",
        avg_sentiment: 2.1,
        top_character: "Shadow Villain",
      },
    });

    expect(session.id).toBeDefined();
    expect(session.approved_by_author).toBe(false);

    const approved = await approveShowrunnerSession(session.id);
    expect(approved).not.toBeNull();
    expect(approved?.approved_by_author).toBe(true);

    const sessions = await getShowrunnerSessions(mangaId);
    expect(sessions.length).toBeGreaterThan(0);
  });
});
