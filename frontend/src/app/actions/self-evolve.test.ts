import { describe, it, expect } from "vitest";
import { runModelBenchmarkAction } from "./self-evolve";

describe("Self-Evolve Server Actions", () => {
  it("evaluates model benchmark and generates fine-tuning recommendations", async () => {
    const formData = new FormData();
    formData.append("panelArtQuality", "0.92");
    formData.append("voiceDubNaturalness", "0.88");
    formData.append("motionSmoothness", "0.89");
    formData.append("audienceRetentionRate", "0.84");

    const res = await runModelBenchmarkAction(formData);
    expect(res.success).toBe(true);
    expect(res.benchmark).toBeDefined();
    expect(res.benchmark?.compositeStudioScore).toBeGreaterThan(80);
    expect(res.recommendation?.status).toBe("OPTIMAL");
    expect(res.recommendation?.suggestedLoRALearningRate).toBe(0.00008);
    expect(res.recommendation?.recommendedActions[0]).toContain("aesthetic fidelity bounds");
  });

  it("handles fallback defaults and triggers tuning recommendations if low scores provided", async () => {
    const formData = new FormData();
    formData.append("panelArtQuality", "0.55");
    formData.append("motionSmoothness", "0.60");

    const res = await runModelBenchmarkAction(formData);
    expect(res.success).toBe(true);
    expect(res.benchmark).toBeDefined();
    expect(res.recommendation?.status).toBe("CRITICAL_DRIFT");
    expect(res.recommendation?.fineTuneTargetModel).toBe("ANIMOTION_DNERF");
  });
});
