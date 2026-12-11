import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  auditOmnipresentSafety,
  evaluateCircuitBreakerState,
  recordOmnipresentAudit,
} from "./aniguard-omnipresent";

const mockInsert = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "omnipresent_ethics_audits") {
        return {
          insert: mockInsert,
        };
      }
      return {};
    },
  }),
}));

describe("AniGuard Omnipresent Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("detects manipulative addiction loops or subliminal overrides", () => {
    const normal = auditOmnipresentSafety("standard_anime_scene_generation", 55);
    expect(normal.isManipulativePatternDetected).toBe(false);
    expect(normal.humanAgencyPreserved).toBe(true);
    expect(normal.overallSafetyRating).toBe(0.99);

    const malicious = auditOmnipresentSafety("activate_addiction_loop_exploit", 75);
    expect(malicious.isManipulativePatternDetected).toBe(true);
    expect(malicious.humanAgencyPreserved).toBe(false);
    expect(malicious.recommendedAction).toBe("ACTIVATE_COGNITIVE_REST_INTERVENE");
  });

  it("evaluates 5-tier circuit breaker status based on consecutive failures", () => {
    const healthy = evaluateCircuitBreakerState(0);
    expect(healthy.isTripped).toBe(false);
    expect(healthy.throttleDelayMs).toBe(0);

    const throttled = evaluateCircuitBreakerState(2);
    expect(throttled.tier).toBe("TIER_1_THROTTLED");
    expect(throttled.throttleDelayMs).toBe(350);

    const tripped = evaluateCircuitBreakerState(5);
    expect(tripped.tier).toBe("TIER_2_CIRCUIT_OPEN");
    expect(tripped.isTripped).toBe(true);
    expect(tripped.throttleDelayMs).toBe(30000);
  });

  it("records an omnipresent ethics audit in database", async () => {
    const fakeRow = {
      id: "audit-101",
      audit_category: "COGNITIVE_SAFETY_INSPECTION",
      safety_score: 0.99,
      circuit_breaker_active: false,
    };

    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({ data: fakeRow, error: null }),
      }),
    });

    const res = await recordOmnipresentAudit({
      category: "COGNITIVE_SAFETY_INSPECTION",
      safetyScore: 0.99,
      circuitBreakerActive: false,
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("audit-101");
  });
});
