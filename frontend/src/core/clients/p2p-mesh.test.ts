import { describe, it, expect, vi } from "vitest";
import {
  updateMeshNodeTelemetry,
  getMeshNodeStats,
  evaluateMeshBadges,
  MESH_BADGES,
} from "./p2p-mesh";

vi.mock("./supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
      }),
      upsert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
      }),
    }),
  })),
}));

describe("AniMesh P2P Video Swarm Client Engine", () => {
  const testUser = "usr-p2p-tester";

  it("should update node telemetry and report bandwidth savings", async () => {
    const node = await updateMeshNodeTelemetry({
      userId: testUser,
      bytesSharedDelta: 50 * 1024 * 1024,
      activePeers: 5,
    });

    expect(node.user_id).toBe(testUser);
    expect(node.bandwidth_saved_mb).toBeGreaterThan(0);
    expect(node.savings_percentage).toBeGreaterThan(50);
  });

  it("should retrieve node stats accurately", async () => {
    const stats = await getMeshNodeStats(testUser);
    expect(stats.user_id).toBe(testUser);
    expect(stats.active_peers).toBe(5);
  });

  it("should unlock mesh incentive badges when byte thresholds are met", () => {
    // 50 MB: No badges unlocked
    const badges50mb = evaluateMeshBadges(50 * 1024 * 1024);
    expect(badges50mb.every((b) => !b.unlocked)).toBe(true);

    // 150 MB: SEEDER_NOVICE unlocked
    const badges150mb = evaluateMeshBadges(150 * 1024 * 1024);
    const novice = badges150mb.find((b) => b.code === "SEEDER_NOVICE");
    expect(novice?.unlocked).toBe(true);

    // 12 GB: All badges unlocked
    const badges12gb = evaluateMeshBadges(12 * 1024 * 1024 * 1024);
    expect(badges12gb.every((b) => b.unlocked)).toBe(true);
  });
});
