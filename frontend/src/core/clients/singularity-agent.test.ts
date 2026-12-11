import { describe, it, expect, vi } from "vitest";
import {
  orchestrateSingularitySwarm,
  dispatchSingularityTask,
  registerSingularityIpAgreement,
} from "./singularity-agent";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "task-999",
        swarm_id: "swarm-xyz",
        agent_role: "ScriptWriterAgent",
        execution_status: "PENDING",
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

describe("AniSingularity Multi-Agent Swarm Client Engine", () => {
  it("orchestrates multi-agent swarm chapter generation", async () => {
    const summary = await orchestrateSingularitySwarm("A lone cyborg discovers ancient magic in Neo-Shibuya", "Cyberpunk Shonen", 3);
    expect(summary.canonVerified).toBe(true);
    expect(summary.totalPages).toBe(3);
    expect(summary.totalPanels).toBeGreaterThan(0);
    expect(summary.qaScore).toBeGreaterThan(0.9);
    expect(summary.pages).toHaveLength(3);
    expect(summary.pages[0].layoutType).toBe("HERO_SPLASH");
  });

  it("dispatches individual agent task", async () => {
    const { data, error } = await dispatchSingularityTask({
      swarmId: "swarm-xyz",
      agentRole: "ScriptWriterAgent",
      payload: { prompt: "Generate battle scene" },
    });
    expect(error).toBeNull();
    expect(data?.id).toBe("task-999");
  });

  it("registers IP licensing agreement", async () => {
    const res = await registerSingularityIpAgreement("proj-1", "user-creator", 15);
    expect(res.success).toBe(true);
    expect(res.agreementId).toBe("task-999");
  });
});
