import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  triggerShowrunnerRebranch,
  approveShowrunnerSessionAction,
  submitCommunityFeedbackSignalAction,
  getShowrunnerSessionsAction,
} from "./showrunner";

let mockUser: { id: string } | null = { id: "usr-showrunner-test" };

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("@/core/clients/supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: [], error: null }),
          single: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      }),
    }),
    rpc: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
  })),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    auth: {
      getUser: vi.fn().mockImplementation(() =>
        Promise.resolve({ data: { user: mockUser }, error: null })
      ),
    },
    rpc: vi.fn().mockResolvedValue({
      data: [
        {
          avg_sentiment: 2.1,
          top_requested_character: "Akira",
          branch_recommendation: "ACTION_ESCALATION_REQUIRED",
        },
      ],
      error: null,
    }),
    from: vi.fn().mockReturnValue({
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: {
              id: "session-mock-01",
              manga_id: "manga-test-01",
              proposed_branch_title:
                "AI Revision based on: ACTION_ESCALATION_REQUIRED",
              script_revisions: {
                recommendation: "ACTION_ESCALATION_REQUIRED",
                avg_sentiment: 2.1,
                top_character: "Akira",
              },
              approved_by_author: false,
              created_at: new Date().toISOString(),
            },
            error: null,
          }),
        }),
      }),
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: {
                id: "session-mock-01",
                approved_by_author: true,
              },
              error: null,
            }),
          }),
        }),
      }),
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: [], error: null }),
        }),
      }),
    }),
  })),
}));

describe("AniVerse V17 AI Showrunner Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = { id: "usr-showrunner-test" };
  });

  it("throws Unauthorized if user is not authenticated", async () => {
    mockUser = null;
    await expect(
      triggerShowrunnerRebranch("manga-test-01", 1)
    ).rejects.toThrow("Unauthorized");
  });

  it("executes Blueprint 2 triggerShowrunnerRebranch successfully", async () => {
    const res = await triggerShowrunnerRebranch("manga-test-01", 1);
    expect(res.success).toBe(true);
    expect(res.session).toBeDefined();
    expect(res.session.script_revisions.recommendation).toBe(
      "ACTION_ESCALATION_REQUIRED"
    );
  });

  it("approves showrunner session when requested by author", async () => {
    const res = await approveShowrunnerSessionAction(
      "session-mock-01",
      "manga-test-01"
    );
    expect(res.success).toBe(true);
    expect(res.session).toBeDefined();
  });

  it("submits community feedback signal", async () => {
    const res = await submitCommunityFeedbackSignalAction({
      mangaId: "manga-test-01",
      chapterNumber: 2,
      sentimentScore: 4.5,
      topCharacter: "Akira",
    });

    expect(res.success).toBe(true);
    expect(res.signal).toBeDefined();
  });

  it("retrieves showrunner sessions", async () => {
    const sessions = await getShowrunnerSessionsAction("manga-test-01");
    expect(Array.isArray(sessions)).toBe(true);
  });
});
