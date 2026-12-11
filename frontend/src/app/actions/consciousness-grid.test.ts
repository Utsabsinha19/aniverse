import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  syncConsciousnessGridAction,
  fetchCollectiveConsciousnessAction,
} from "./consciousness-grid";

const mockGetUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

vi.mock("@/core/clients/consciousness-grid", () => ({
  generateCognitiveSyncVector: vi.fn().mockReturnValue(new Array(512).fill(0.01)),
  syncOmnipresentMindGrid: vi.fn().mockImplementation(async (params) => {
    if (params.sessionId === "bad-session") {
      return { data: null, error: new Error("DB Error") };
    }
    return {
      data: {
        id: "grid-101",
        session_id: params.sessionId,
        user_id: params.userId,
        cognitive_sync_vector: params.syncVector,
        latency_ms: params.latencyMs || 0.85,
      },
      error: null,
    };
  }),
  aggregateCollectiveFanConsciousness: vi.fn().mockReturnValue({
    activeWatchersCount: 14280,
    meanCognitiveResonance: 0.96,
    climaxModulationScale: 2.2,
    particleVfxMultiplier: 3.3,
    atmosphericSoundscapeMode: "HYPER_INTENSE",
  }),
}));

describe("Consciousness Grid Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("syncs consciousness grid for authenticated user", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-alpha" } },
    });

    const res = await syncConsciousnessGridAction("session-good", 0.75);
    expect(res.success).toBe(true);
    expect(res.grid?.id).toBe("grid-101");
    expect(res.collective?.atmosphericSoundscapeMode).toBe("HYPER_INTENSE");
  });

  it("fails when user is unauthenticated", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
    });

    const res = await syncConsciousnessGridAction("session-good");
    expect(res.success).toBe(false);
    expect(res.error).toBe("Unauthorized");
  });

  it("fetches collective fan consciousness successfully", async () => {
    const res = await fetchCollectiveConsciousnessAction();
    expect(res.success).toBe(true);
    expect(res.collective?.activeWatchersCount).toBe(14280);
  });
});
