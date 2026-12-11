import { describe, it, expect, vi } from "vitest";
import {
  logBiometricSession,
  getBiometricSessions,
  calculateBiometricSceneAdaptation,
} from "./biometric";

vi.mock("./supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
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

describe("AniSense BCI Client Engine", () => {
  const userId = "usr-bci-tester";

  it("should calculate high adrenaline combat scene adaptation when heart rate > 95", () => {
    const params = calculateBiometricSceneAdaptation(110, 0.85);
    expect(params.recommendedMood).toBe("ADRENALINE_COMBAT");
    expect(params.ostVolumeMultiplier).toBeGreaterThan(1.0);
    expect(params.pacingCutSpeedMultiplier).toBeGreaterThan(1.0);
  });

  it("should calculate dialogue boost when focus index is low (<0.4)", () => {
    const params = calculateBiometricSceneAdaptation(72, 0.3);
    expect(params.recommendedMood).toBe("EMOTIONAL_FOCUS");
    expect(params.dialogueBoostDb).toBeGreaterThanOrEqual(4.0);
  });

  it("should log biometric session entries and persist telemetry", async () => {
    const log = await logBiometricSession({
      userId,
      sessionId: "session-watch-01",
      heartRate: 88,
      focusIndex: 0.72,
    });

    expect(log.id).toBeDefined();
    expect(log.avg_heart_rate).toBe(88);
    expect(log.adapted_scene_params).toBeDefined();

    const sessions = await getBiometricSessions(userId);
    expect(sessions.some((s) => s.id === log.id)).toBe(true);
  });
});
