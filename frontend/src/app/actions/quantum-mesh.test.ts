import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  syncAssetStateAction,
  fetchRoomAssetStatesAction,
} from "./quantum-mesh";

vi.mock("@/core/clients/quantum-mesh", () => ({
  syncQuantumAssetState: vi.fn().mockImplementation(async ({ assetId, spatialRoomId, transformMatrix, latencyMs }) => {
    if (assetId === "error-asset") {
      return { data: null, error: new Error("Sync failure") };
    }
    return {
      data: {
        id: "mesh-001",
        asset_id: assetId,
        spatial_room_id: spatialRoomId,
        transform_matrix: transformMatrix,
        latency_ms: latencyMs || 1,
      },
      error: null,
    };
  }),
  getSpatialRoomAssetStates: vi.fn().mockImplementation(async (roomId: string) => {
    if (roomId === "error-room") {
      return { data: null, error: new Error("DB failure") };
    }
    return {
      data: [
        {
          id: "mesh-001",
          asset_id: "asset-1",
          spatial_room_id: roomId,
          latency_ms: 1,
        },
      ],
      error: null,
    };
  }),
  predictiveMeshPrefetch: vi.fn().mockImplementation(() => ({
    predictedPosition: [0.1, 1.5, 0.4],
    predictedFocalSector: "SECTOR_0_0",
    preFetchAngles: [0, 45, 90],
    anticipationWindowMs: 25,
  })),
}));

describe("Quantum Mesh Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("syncAssetStateAction", () => {
    it("synchronizes 3D transform and returns predictive prefetch", async () => {
      const res = await syncAssetStateAction(
        "asset-holo-katana",
        "room-1",
        {
          position: [0, 1.5, -2],
          rotation: [0, 0.707, 0, 0.707],
          scale: [1, 1, 1],
        },
        1
      );

      expect(res.success).toBe(true);
      expect(res.state?.asset_id).toBe("asset-holo-katana");
      expect(res.prefetch?.anticipationWindowMs).toBe(25);
    });

    it("fails when assetId is missing", async () => {
      const res = await syncAssetStateAction(
        "",
        "room-1",
        {
          position: [0, 0, 0],
          rotation: [0, 0, 0, 1],
          scale: [1, 1, 1],
        }
      );

      expect(res.success).toBe(false);
      expect(res.error).toBe("Asset ID is required");
    });
  });

  describe("fetchRoomAssetStatesAction", () => {
    it("fetches room asset states", async () => {
      const res = await fetchRoomAssetStatesAction("room-1");
      expect(res.success).toBe(true);
      expect(res.assets).toHaveLength(1);
    });

    it("fails if room ID is missing", async () => {
      const res = await fetchRoomAssetStatesAction("");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Room ID is required");
    });
  });
});
