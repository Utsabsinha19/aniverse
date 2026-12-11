import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  triggerSwarmReplication,
  autotuneSwarmAction,
  fetchProjectSwarmsAction,
} from "./swarm-replicator";

const mockGetUser = vi.fn();
const mockInsertSwarm = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
    from: (table: string) => {
      if (table === "self_replicating_ip_swarms") {
        return {
          insert: mockInsertSwarm,
        };
      }
      return {};
    },
  }),
}));

vi.mock("@/core/clients/swarm-replicator", () => ({
  getProjectSwarms: vi.fn().mockImplementation(async (parentMangaId: string) => {
    if (parentMangaId === "error-id") {
      return { data: null, error: new Error("DB failure") };
    }
    return {
      data: [
        {
          id: "swarm-001",
          parent_manga_id: parentMangaId,
          swarm_name: `AutoSwarm-${parentMangaId.substring(0, 8)}-es`,
          regional_locale: "es",
          generated_episodes_count: 3,
          biometric_engagement_score: 0.94,
        },
      ],
      error: null,
    };
  }),
  autotuneEpisodePacing: vi.fn().mockImplementation((hrv: number, dropoff: number) => ({
    recommendedPacing: dropoff > 0.3 ? "ACCELERATE_ACTION" : "BALANCED_CLIFFHANGER",
    soundtrackTempoBpm: 140,
    cliffhangerDensityScore: 0.9,
    targetCutIntervalSeconds: 2.5,
  })),
}));

describe("Swarm Replicator Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("triggerSwarmReplication (Blueprint 2)", () => {
    it("successfully triggers swarm replication for authenticated user", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-alpha" } },
      });

      mockInsertSwarm.mockReturnValue({
        select: () => ({
          single: vi.fn().mockResolvedValue({
            data: { id: "swarm-omega-1" },
            error: null,
          }),
        }),
      });

      const res = await triggerSwarmReplication("proj-manga-12345678", "ja");
      expect(res.success).toBe(true);
      expect(res.swarmId).toBe("swarm-omega-1");
      expect(mockInsertSwarm).toHaveBeenCalledWith({
        parent_manga_id: "proj-manga-12345678",
        swarm_name: "AutoSwarm-proj-man-ja",
        regional_locale: "ja",
        biometric_engagement_score: 0.92,
      });
    });

    it("throws Unauthorized if unauthenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
      });

      await expect(
        triggerSwarmReplication("proj-1", "en")
      ).rejects.toThrow("Unauthorized");
    });
  });

  describe("autotuneSwarmAction", () => {
    it("returns autotuned pacing recommendations based on biometric data", async () => {
      const res = await autotuneSwarmAction("swarm-1", 75, 0.4);
      expect(res.success).toBe(true);
      expect(res.tuning?.recommendedPacing).toBe("ACCELERATE_ACTION");
    });
  });

  describe("fetchProjectSwarmsAction", () => {
    it("fetches active swarms for a parent universe", async () => {
      const res = await fetchProjectSwarmsAction("proj-1");
      expect(res.success).toBe(true);
      expect(res.swarms).toHaveLength(1);
    });

    it("fails when parent ID is missing", async () => {
      const res = await fetchProjectSwarmsAction("");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Parent manga ID is required");
    });
  });
});
