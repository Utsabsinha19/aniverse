import { describe, it, expect } from "vitest";
import {
  evaluateModelQualityBenchmark,
  generateFineTuningAdvice,
} from "./self-evolve";

describe("AniStudio Self-Evolve Client", () => {
  it("evaluates multimodal model quality benchmarks into weighted composite", () => {
    const benchmark = evaluateModelQualityBenchmark(0.9, 0.85, 0.88, 0.8);
    expect(benchmark.compositeStudioScore).toBeGreaterThan(80);
    expect(benchmark.panelArtQuality).toBe(0.9);
    expect(benchmark.voiceDubNaturalness).toBe(0.85);
  });

  it("detects model drift and issues hyperparameter fine-tuning advice", () => {
    // Low panel quality
    const lowArt = evaluateModelQualityBenchmark(0.65, 0.85, 0.85, 0.8);
    const adviceArt = generateFineTuningAdvice(lowArt);
    expect(adviceArt.status).toBe("ATTENTION_REQUIRED");
    expect(adviceArt.fineTuneTargetModel).toBe("SDXL_TURBO_INK");
    expect(adviceArt.recommendedActions.some((a) => a.includes("guidance"))).toBe(true);

    // Optimal state
    const optimal = evaluateModelQualityBenchmark(0.95, 0.95, 0.95, 0.95);
    const adviceOpt = generateFineTuningAdvice(optimal);
    expect(adviceOpt.status).toBe("OPTIMAL");
  });
});
