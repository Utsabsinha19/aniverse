import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  recordHapticPatternAction,
  fetchUserHapticStreamsAction,
} from "./haptics";

vi.mock("@/core/clients/haptics", () => ({
  synthesizeHapticPattern: vi.fn().mockImplementation((patternCode: string, intensity: number) => ({
    patternCode,
    frequencyHz: 120,
    intensity,
    vibrationSequenceMs: [50, 20, 50],
    description: `Synthesized ${patternCode}`,
  })),
  recordHapticTelemetry: vi.fn().mockImplementation(async ({ userId, patternCode, intensity, durationMs }) => {
    if (userId === "db-error-user") {
      return { data: null, error: new Error("DB stream connection error") };
    }
    return {
      data: {
        id: "stream-001",
        user_id: userId,
        tactile_pattern_code: patternCode,
        intensity_level: intensity,
        duration_ms: durationMs,
        created_at: new Date().toISOString(),
      },
      error: null,
    };
  }),
  getRecentHapticStreams: vi.fn().mockImplementation(async (userId: string) => {
    if (userId === "db-error-user") {
      return { data: null, error: new Error("DB stream fetch error") };
    }
    return {
      data: [
        {
          id: "stream-001",
          user_id: userId,
          tactile_pattern_code: "SWORD_PARRY",
          intensity_level: 0.9,
          duration_ms: 120,
          created_at: new Date().toISOString(),
        },
      ],
      error: null,
    };
  }),
}));

describe("Haptics Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("recordHapticPatternAction", () => {
    it("successfully creates and synthesizes a haptic pulse telemetry record", async () => {
      const formData = new FormData();
      formData.append("userId", "user-neo");
      formData.append("patternCode", "SWORD_PARRY");
      formData.append("intensity", "0.95");
      formData.append("durationMs", "140");

      const res = await recordHapticPatternAction(formData);
      expect(res.success).toBe(true);
      expect(res.pulse?.patternCode).toBe("SWORD_PARRY");
      expect(res.record?.id).toBe("stream-001");
      expect(res.record?.user_id).toBe("user-neo");
    });

    it("fails when userId is missing", async () => {
      const formData = new FormData();
      formData.append("patternCode", "AURA_SURGE");

      const res = await recordHapticPatternAction(formData);
      expect(res.success).toBe(false);
      expect(res.error).toBe("User ID is required");
    });

    it("handles db recording errors cleanly", async () => {
      const formData = new FormData();
      formData.append("userId", "db-error-user");
      formData.append("patternCode", "RAINFALL");

      const res = await recordHapticPatternAction(formData);
      expect(res.success).toBe(false);
      expect(res.error).toBe("DB stream connection error");
    });
  });

  describe("fetchUserHapticStreamsAction", () => {
    it("returns telemetry records for a valid user", async () => {
      const res = await fetchUserHapticStreamsAction("user-neo");
      expect(res.success).toBe(true);
      expect(res.streams).toHaveLength(1);
      expect(res.streams?.[0].tactile_pattern_code).toBe("SWORD_PARRY");
    });

    it("fails when userId is missing", async () => {
      const res = await fetchUserHapticStreamsAction("");
      expect(res.success).toBe(false);
      expect(res.error).toBe("User ID is required");
    });

    it("handles db errors gracefully", async () => {
      const res = await fetchUserHapticStreamsAction("db-error-user");
      expect(res.success).toBe(false);
      expect(res.error).toBe("DB stream fetch error");
    });
  });
});
