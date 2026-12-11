import { describe, it, expect, vi } from "vitest";
import {
  synthesizeHapticPattern,
  recordHapticTelemetry,
  getRecentHapticStreams,
} from "./haptics";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue({
      data: [
        {
          id: "hap-1",
          user_id: "user-1",
          tactile_pattern_code: "SWORD_PARRY",
          intensity_level: 1.0,
          duration_ms: 150,
        },
      ],
      error: null,
    }),
    insert: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "hap-new",
        user_id: "user-1",
        tactile_pattern_code: "AURA_SURGE",
        intensity_level: 0.9,
        duration_ms: 200,
      },
      error: null,
    }),
  });

  return {
    createClient: () => ({
      from: mockFrom,
    }),
  };
});

describe("AniTouch Haptics Client", () => {
  it("synthesizes haptic patterns with frequency and vibration pulse sequences", () => {
    const sword = synthesizeHapticPattern("SWORD_PARRY", 1.0);
    expect(sword.vibrationSequenceMs).toBeDefined();
    expect(sword.frequencyHz).toBe(280);
    expect(sword.intensity).toBe(1.0);

    const rain = synthesizeHapticPattern("RAINFALL", 0.8);
    expect(rain.frequencyHz).toBe(80);
    expect(rain.intensity).toBeLessThan(0.8);
  });

  it("records haptic telemetry stream", async () => {
    const { data, error } = await recordHapticTelemetry({
      userId: "user-1",
      patternCode: "AURA_SURGE",
      intensity: 0.9,
      durationMs: 200,
    });
    expect(error).toBeNull();
    expect(data?.id).toBe("hap-new");
  });

  it("fetches recent haptic streams for user", async () => {
    const { data, error } = await getRecentHapticStreams("user-1");
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].tactile_pattern_code).toBe("SWORD_PARRY");
  });
});
