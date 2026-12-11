import { describe, it, expect } from "vitest";
import {
  registerComputeNode,
  getComputeNodes,
  dispatchComputeJob,
  calculateComputeRewardCredits,
} from "./gpu-grid";

describe("AniCompute Grid Decentralized Compute Swarm", () => {
  it("should register a user compute node and list online nodes", async () => {
    const node = await registerComputeNode({
      userId: "usr-grid-worker-01",
      deviceName: "NVIDIA RTX 3080 Ti",
      vramGb: 12,
      flopsTflops: 34.1,
    });

    expect(node.id).toBeDefined();
    expect(node.status).toBe("ONLINE");

    const nodes = await getComputeNodes();
    expect(nodes.some((n) => n.id === node.id)).toBe(true);
  });

  it("should dispatch a Gaussian Splat rendering job and allocate credits", async () => {
    const job = await dispatchComputeJob({
      projectType: "GAUSSIAN_SPLAT",
      payload: { mangaPanelId: "panel-test-77" },
    });

    expect(job.id).toBeDefined();
    expect(job.project_type).toBe("GAUSSIAN_SPLAT");
    expect(job.reward_credits).toBe(45.0);
  });

  it("should calculate reward credits based on TFLOPS and duration", () => {
    // 80 TFLOPS for 120 seconds: 80 * 2 * 0.5 = 80 credits
    const credits = calculateComputeRewardCredits(80, 120);
    expect(credits).toBe(80);
  });
});
