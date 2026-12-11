import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/core/clients/consciousness-grid", () => ({
  syncOmnipresentMindGrid: vi.fn().mockImplementation(async (params) => ({
    data: {
      id: "grid-test-01",
      session_id: params.sessionId,
      user_id: params.userId,
      cognitive_sync_vector: params.syncVector,
      latency_ms: params.latencyMs,
    },
    error: null,
  })),
  aggregateCollectiveFanConsciousness: vi.fn().mockReturnValue({
    activeWatchersCount: 14280,
    meanCognitiveResonance: 0.96,
    climaxModulationScale: 2.2,
    particleVfxMultiplier: 3.3,
    atmosphericSoundscapeMode: "HYPER_INTENSE",
  }),
  generateCognitiveSyncVector: vi.fn().mockReturnValue(new Array(512).fill(0.05)),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "user-alpha" } },
      }),
    },
  }),
}));

const { POST, GET } = await import("./route");

describe("API /api/consciousness/sync-grid", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("POST returns 201 with synchronized mind grid and collective fan consciousness", async () => {
    const req = new NextRequest("http://localhost/api/consciousness/sync-grid", {
      method: "POST",
      body: JSON.stringify({
        sessionId: "session-123",
        latencyMs: 0.85,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.grid.id).toBe("grid-test-01");
    expect(json.collective.atmosphericSoundscapeMode).toBe("HYPER_INTENSE");
  });

  it("GET returns 200 with collective telemetry and active mesh metrics", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.collective.activeWatchersCount).toBe(14280);
    expect(json.telemetry.globalRoutingLatencyMs).toBe(0.85);
  });
});
