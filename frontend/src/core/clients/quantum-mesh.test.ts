import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  syncQuantumAssetState,
  getSpatialRoomAssetStates,
  predictiveMeshPrefetch,
} from "./quantum-mesh";

const mockUpsert = vi.fn();
const mockSelect = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "quantum_asset_states") {
        return {
          upsert: mockUpsert,
          select: mockSelect,
        };
      }
      return {};
    },
  }),
}));

describe("Quantum Mesh Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("synchronizes 3D asset state into the quantum mesh", async () => {
    mockUpsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: "mesh-state-1",
            asset_id: "asset-1",
            spatial_room_id: "room-1",
            transform_matrix: {
              position: [0, 1.5, -2],
              rotation: [0, 0.707, 0, 0.707],
              scale: [1, 1, 1],
            },
            latency_ms: 1,
          },
          error: null,
        }),
      }),
    });

    const res = await syncQuantumAssetState({
      assetId: "asset-1",
      spatialRoomId: "room-1",
      transformMatrix: {
        position: [0, 1.5, -2],
        rotation: [0, 0.707, 0, 0.707],
        scale: [1, 1, 1],
      },
      latencyMs: 1,
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("mesh-state-1");
    expect(res.data?.latency_ms).toBe(1);
  });

  it("calculates predictive mesh prefetch angles and focal sector", () => {
    const prefetch = predictiveMeshPrefetch([0, 1.5, 0], [10, 0, 15], 0.016);
    expect(prefetch.predictedPosition[0]).toBeGreaterThan(0);
    expect(prefetch.predictedFocalSector).toBeDefined();
    expect(prefetch.preFetchAngles).toHaveLength(8);
    expect(prefetch.anticipationWindowMs).toBe(25);
  });

  it("retrieves asset states for a spatial room", async () => {
    mockSelect.mockReturnValue({
      eq: vi.fn().mockResolvedValue({
        data: [
          {
            id: "mesh-state-1",
            asset_id: "asset-1",
            spatial_room_id: "room-1",
          },
        ],
        error: null,
      }),
    });

    const res = await getSpatialRoomAssetStates("room-1");
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(1);
  });
});
