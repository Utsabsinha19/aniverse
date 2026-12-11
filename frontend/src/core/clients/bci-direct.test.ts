import { describe, it, expect, vi } from "vitest";
import {
  extractEegSpectralFeatures,
  computeCognitiveSceneAdaptation,
  getRecentNeuralStreams,
  recordBciNeuralStream,
} from "./bci-direct";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue({
      data: [
        {
          id: "bci-1",
          user_id: "user-123",
          valence_score: 0.5,
          cognitive_load: 0.4,
          focus_attention: 0.8,
        },
      ],
      error: null,
    }),
    insert: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "bci-new",
        user_id: "user-123",
        valence_score: 0.6,
        cognitive_load: 0.3,
        focus_attention: 0.85,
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

describe("AniMind BCI Direct Client Engine", () => {
  it("extracts EEG spectral features from raw microvolts", () => {
    const rawSamples = [12.5, -8.3, 14.2, -5.1, 9.8, -11.0, 4.3];
    const bands = extractEegSpectralFeatures(rawSamples);
    expect(bands.alpha).toBeGreaterThan(0);
    expect(bands.beta).toBeGreaterThan(0);
    expect(bands.theta).toBeGreaterThan(0);
    expect(bands.delta).toBeGreaterThan(0);
    expect(bands.gamma).toBeGreaterThan(0);
    const sum = bands.alpha + bands.beta + bands.theta + bands.delta + bands.gamma;
    expect(sum).toBeCloseTo(1.0, 1);
  });

  it("computes cognitive scene adaptation parameters", () => {
    // High focus & positive valence -> HIGH_OCTANE_ACTION
    const actionAdapt = computeCognitiveSceneAdaptation(0.5, 0.4, 0.85);
    expect(actionAdapt.suggestedPacingState).toBe("HIGH_OCTANE_ACTION");
    expect(actionAdapt.ostTempoMultiplier).toBeGreaterThan(1.0);

    // High cognitive load & negative valence -> SLOW_CINEMATIC
    const dramaAdapt = computeCognitiveSceneAdaptation(-0.3, 0.8, 0.3);
    expect(dramaAdapt.suggestedPacingState).toBe("SLOW_CINEMATIC");
    expect(dramaAdapt.subtitleFontSizeDelta).toBeGreaterThanOrEqual(1);
  });

  it("fetches recent neural telemetry streams", async () => {
    const { data, error } = await getRecentNeuralStreams("user-123");
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].focus_attention).toBe(0.8);
  });

  it("records neural stream to persistence layer", async () => {
    const { data, error } = await recordBciNeuralStream({
      userId: "user-123",
      valenceScore: 0.6,
      cognitiveLoad: 0.3,
      focusAttention: 0.85,
    });
    expect(error).toBeNull();
    expect(data?.id).toBe("bci-new");
  });
});
