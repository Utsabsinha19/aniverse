import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  auditOmnipresentSafetyAction,
} from "./aniguard-omnipresent";

vi.mock("@/core/clients/aniguard-omnipresent", () => ({
  auditOmnipresentSafety: vi.fn().mockImplementation((intent: string, load: number) => ({
    isManipulativePatternDetected: intent.includes("exploit"),
    cognitiveLoadScore: load,
    humanAgencyPreserved: !intent.includes("exploit"),
    recommendedAction: intent.includes("exploit")
      ? "ACTIVATE_COGNITIVE_REST_INTERVENE"
      : "ALLOW_NEURAL_STREAM_UNRESTRICTED",
    overallSafetyRating: intent.includes("exploit") ? 0.42 : 0.99,
  })),
  evaluateCircuitBreakerState: vi.fn().mockImplementation((failures: number) => ({
    tier: failures >= 5 ? "TIER_2_CIRCUIT_OPEN" : "TIER_1_THROTTLED",
    isTripped: failures >= 5,
    throttleDelayMs: failures >= 5 ? 30000 : 0,
    cacheTtlSeconds: 86400,
    message: "Resilience status verified",
  })),
  recordOmnipresentAudit: vi.fn().mockResolvedValue({
    data: {
      id: "audit-007",
      audit_category: "COGNITIVE_SAFETY_INSPECTION",
      safety_score: 0.99,
      circuit_breaker_active: false,
    },
    error: null,
  }),
}));

describe("AniGuard Omnipresent Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("audits omnipresent safety and returns inspection telemetry", async () => {
    const fd = new FormData();
    fd.append("sessionIntent", "standard_action_anime_pacing");
    fd.append("cognitiveLoad", "62");
    fd.append("failureCount", "0");

    const res = await auditOmnipresentSafetyAction(fd);
    expect(res.success).toBe(true);
    expect(res.inspection?.humanAgencyPreserved).toBe(true);
    expect(res.inspection?.overallSafetyRating).toBe(0.99);
    expect(res.circuitBreaker?.isTripped).toBe(false);
  });

  it("intervenes when manipulative pattern is detected", async () => {
    const fd = new FormData();
    fd.append("sessionIntent", "exploit_dopamine_gate");
    fd.append("cognitiveLoad", "95");
    fd.append("failureCount", "5");

    const res = await auditOmnipresentSafetyAction(fd);
    expect(res.success).toBe(true);
    expect(res.inspection?.humanAgencyPreserved).toBe(false);
    expect(res.inspection?.recommendedAction).toBe("ACTIVATE_COGNITIVE_REST_INTERVENE");
    expect(res.circuitBreaker?.isTripped).toBe(true);
  });
});
