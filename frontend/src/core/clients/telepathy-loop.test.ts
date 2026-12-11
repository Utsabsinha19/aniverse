import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  decodeNeuralThoughtIntent,
  createTelepathySession,
  fetchUserTelepathySessions,
} from "./telepathy-loop";

const mockInsert = vi.fn();
const mockSelect = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "synthetic_telepathy_sessions") {
        return {
          insert: mockInsert,
          select: mockSelect,
        };
      }
      return {};
    },
  }),
}));

describe("Telepathy Loop Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("decodes neural telemetry into visual prompt with auto-dispatch eligibility when clarity >= 0.80", () => {
    const result = decodeNeuralThoughtIntent({
      alphaHz: 11.5,
      betaHz: 16.0,
      gammaHz: 48.0,
      signalToNoiseRatio: 0.98,
    });

    expect(result.cognitiveClarityScore).toBeGreaterThanOrEqual(0.80);
    expect(result.autoDispatchEligible).toBe(true);
    expect(result.thoughtIntentSummary).toContain("High-energy battle sequence");
    expect(result.decodedVisualPrompt).toContain("azure plasma lightning");
  });

  it("flags auto-dispatch as ineligible if cognitive clarity is below threshold", () => {
    const result = decodeNeuralThoughtIntent({
      alphaHz: 7.0,
      betaHz: 12.0,
      gammaHz: 20.0,
      signalToNoiseRatio: 0.50,
    });

    expect(result.cognitiveClarityScore).toBeLessThan(0.80);
    expect(result.autoDispatchEligible).toBe(false);
  });

  it("creates a telepathy session in the database", async () => {
    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: "session-1",
            user_id: "user-neo",
            session_token: "telepathy_test_token",
            cognitive_clarity_score: 0.92,
          },
          error: null,
        }),
      }),
    });

    const res = await createTelepathySession({
      userId: "user-neo",
      thoughtIntentSummary: "Battle aura",
      cognitiveClarityScore: 0.92,
      decodedVisualPrompt: "Shinobi striking with lightning",
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("session-1");
    expect(res.data?.cognitive_clarity_score).toBe(0.92);
  });

  it("fetches user telepathy history", async () => {
    mockSelect.mockReturnValue({
      eq: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({
          data: [
            {
              id: "session-1",
              user_id: "user-neo",
              cognitive_clarity_score: 0.88,
            },
          ],
          error: null,
        }),
      }),
    });

    const res = await fetchUserTelepathySessions("user-neo");
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(1);
  });
});
