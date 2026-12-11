import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  recordTelepathySessionAction,
  fetchUserTelepathySessionsAction,
} from "./telepathy-loop";

const mockGetUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

vi.mock("@/core/clients/telepathy-loop", () => ({
  decodeNeuralThoughtIntent: vi.fn().mockImplementation(() => ({
    thoughtIntentSummary: "High-energy battle sequence",
    decodedVisualPrompt: "Shinobi striking with lightning",
    cognitiveClarityScore: 0.94,
    autoDispatchEligible: true,
  })),
  createTelepathySession: vi.fn().mockImplementation(async ({ userId }) => {
    if (userId === "error-user") {
      return { data: null, error: new Error("DB failure") };
    }
    return {
      data: {
        id: "session-001",
        user_id: userId,
        session_token: "telepathy_test_token",
        cognitive_clarity_score: 0.94,
      },
      error: null,
    };
  }),
  fetchUserTelepathySessions: vi.fn().mockImplementation(async (userId: string) => ({
    data: [
      {
        id: "session-001",
        user_id: userId,
        session_token: "telepathy_test_token",
        cognitive_clarity_score: 0.94,
      },
    ],
    error: null,
  })),
}));

describe("Telepathy Loop Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("recordTelepathySessionAction", () => {
    it("successfully decodes and records session for authenticated user", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-neo" } },
      });

      const fd = new FormData();
      fd.append("alphaHz", "11.0");
      fd.append("betaHz", "16.0");
      fd.append("gammaHz", "45.0");
      fd.append("signalToNoiseRatio", "0.98");

      const res = await recordTelepathySessionAction(fd);
      expect(res.success).toBe(true);
      expect(res.session?.id).toBe("session-001");
      expect(res.autoDispatched).toBe(true);
    });

    it("fails when unauthenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
      });

      const fd = new FormData();
      const res = await recordTelepathySessionAction(fd);
      expect(res.success).toBe(false);
      expect(res.error).toBe("Unauthorized");
    });
  });

  describe("fetchUserTelepathySessionsAction", () => {
    it("fetches history for authenticated user", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-neo" } },
      });

      const res = await fetchUserTelepathySessionsAction();
      expect(res.success).toBe(true);
      expect(res.sessions).toHaveLength(1);
    });
  });
});
