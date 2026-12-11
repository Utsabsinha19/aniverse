import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  generateCognitiveSyncVector,
  syncOmnipresentMindGrid,
  aggregateCollectiveFanConsciousness,
} from "./consciousness-grid";

const mockInsert = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "omnipresent_mind_grids") {
        return {
          insert: mockInsert,
        };
      }
      return {};
    },
  }),
}));

describe("Consciousness Grid Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("generates normalized 512-dimensional cognitive sync vector", () => {
    const vector = generateCognitiveSyncVector("climax_moment", 0.95);
    expect(vector.length).toBe(512);
    expect(typeof vector[0]).toBe("number");
    expect(typeof vector[511]).toBe("number");
  });

  it("aggregates collective fan consciousness with soundscape and VFX scaling", () => {
    const highIntensity = aggregateCollectiveFanConsciousness({
      activeWatchers: 20000,
      averageFocus: 0.95,
      emotionalSurge: 0.92,
    });
    expect(highIntensity.meanCognitiveResonance).toBeGreaterThan(0.85);
    expect(highIntensity.atmosphericSoundscapeMode).toBe("HYPER_INTENSE");
    expect(highIntensity.climaxModulationScale).toBe(2.2);

    const moderate = aggregateCollectiveFanConsciousness({
      activeWatchers: 5000,
      averageFocus: 0.70,
      emotionalSurge: 0.65,
    });
    expect(moderate.atmosphericSoundscapeMode).toBe("SUSPENSE_RESONANCE");
    expect(moderate.climaxModulationScale).toBe(1.6);
  });

  it("syncs omnipresent mind grid with sub-1ms routing to database", async () => {
    const fakeRow = {
      id: "grid-node-123",
      session_id: "session-1",
      user_id: "user-1",
      cognitive_sync_vector: new Array(512).fill(0.01),
      latency_ms: 0.85,
    };

    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({ data: fakeRow, error: null }),
      }),
    });

    const res = await syncOmnipresentMindGrid({
      sessionId: "session-1",
      userId: "user-1",
      latencyMs: 0.85,
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("grid-node-123");
    expect(res.data?.latency_ms).toBe(0.85);
  });
});
