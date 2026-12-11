import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createSwarmReplicator,
  getProjectSwarms,
  autotuneEpisodePacing,
  calculateSwarmMicroRoyalties,
} from "./swarm-replicator";

const mockInsert = vi.fn();
const mockSelect = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "self_replicating_ip_swarms") {
        return {
          insert: mockInsert,
          select: mockSelect,
        };
      }
      return {};
    },
  }),
}));

describe("Swarm Replicator Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates an autonomous IP swarm in the database", async () => {
    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: "swarm-1",
            parent_manga_id: "manga-proj-1",
            swarm_name: "AutoSwarm-manga-pr-es",
            regional_locale: "es",
            biometric_engagement_score: 0.92,
            generated_episodes_count: 1,
          },
          error: null,
        }),
      }),
    });

    const res = await createSwarmReplicator({
      parentMangaId: "manga-proj-1",
      regionalLocale: "es",
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("swarm-1");
    expect(res.data?.regional_locale).toBe("es");
  });

  it("autotunes pacing to accelerate when audience gaze drops off", () => {
    const tuning = autotuneEpisodePacing(70, 0.45);
    expect(tuning.recommendedPacing).toBe("ACCELERATE_ACTION");
    expect(tuning.soundtrackTempoBpm).toBe(148);
    expect(tuning.cliffhangerDensityScore).toBe(0.95);
    expect(tuning.targetCutIntervalSeconds).toBeLessThan(3.0);
  });

  it("calculates 40% creator royalties and 25% compute costs", () => {
    const royalties = calculateSwarmMicroRoyalties(10, 0.95, 250);
    expect(royalties.totalEpisodes).toBe(10);
    expect(royalties.grossRevenueUsd).toBeGreaterThan(2500);
    expect(royalties.originalAuthorRoyaltyUsd).toBe(Math.round(royalties.grossRevenueUsd * 0.4 * 100) / 100);
    expect(royalties.swarmComputeCostUsd).toBe(Math.round(royalties.grossRevenueUsd * 0.25 * 100) / 100);
  });

  it("retrieves swarms for a parent universe", async () => {
    mockSelect.mockReturnValue({
      eq: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({
          data: [
            {
              id: "swarm-1",
              parent_manga_id: "manga-1",
              swarm_name: "AutoSwarm-1",
            },
          ],
          error: null,
        }),
      }),
    });

    const res = await getProjectSwarms("manga-1");
    expect(res.error).toBeNull();
    expect(res.data).toHaveLength(1);
  });
});
