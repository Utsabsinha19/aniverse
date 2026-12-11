import { describe, it, expect, vi } from "vitest";
import {
  calculateMultiverseEntropyScore,
  detectTemporalParadox,
  getProjectTimelines,
  createTimelineBranch,
} from "./multiverse";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockImplementation((table: string) => {
    if (table === "multiverse_timelines") {
      return {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({
          data: [
            {
              id: "tl-1",
              project_id: "p-1",
              timeline_title: "Alternate Beta",
              entropy_score: 1.44,
            },
          ],
          error: null,
        }),
        insert: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: {
            id: "tl-new",
            project_id: "p-1",
            timeline_title: "Alternate Reality",
            entropy_score: 1.44,
          },
          error: null,
        }),
      };
    }
    // timeline_branch_events
    return {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: {
          id: "ev-new",
          timeline_id: "tl-new",
          branch_point_panel: 12,
          divergence_reason: "Decision made",
        },
        error: null,
      }),
    };
  });

  return {
    createClient: () => ({
      from: mockFrom,
    }),
  };
});

describe("AniMultiverse AI Client", () => {
  it("calculates Shannon entropy score matching Blueprint 1 formula", () => {
    // 0 branches -> 0 entropy
    const zeroRes = calculateMultiverseEntropyScore(0);
    expect(zeroRes.entropyScore).toBe(0.0);
    expect(zeroRes.divergenceComplexity).toBe("LOW");

    // 1 branch -> ln(2) * 1.442695 = 0.693147 * 1.442695 = 1.00
    const oneRes = calculateMultiverseEntropyScore(1);
    expect(oneRes.entropyScore).toBeCloseTo(1.0, 1);

    // 10 branches
    const tenRes = calculateMultiverseEntropyScore(10);
    expect(tenRes.entropyScore).toBeGreaterThan(3.0);
  });

  it("detects critical narrative paradoxes across timeline divergence", () => {
    const canon = { origin_species: "HUMAN_CYBORG", protagonist_name: "Ren" };
    const validDivergent = { moral_alignment: "CHAOTIC_NEUTRAL" };
    const invalidDivergent = { origin_species: "ANCIENT_DEITY" };

    const noParadox = detectTemporalParadox(canon, validDivergent);
    expect(noParadox.hasParadox).toBe(false);

    const paradox = detectTemporalParadox(canon, invalidDivergent);
    expect(paradox.hasParadox).toBe(true);
    expect(paradox.conflicts.length).toBeGreaterThan(0);
  });

  it("fetches project timelines", async () => {
    const { data, error } = await getProjectTimelines("p-1");
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].timeline_title).toBe("Alternate Beta");
  });

  it("creates a new timeline branch and divergence event", async () => {
    const { data, error } = await createTimelineBranch({
      projectId: "p-1",
      branchPointPanel: 12,
      divergenceReason: "Accepted mysterious invitation",
    });
    expect(error).toBeNull();
    expect(data?.timeline.id).toBe("tl-new");
    expect(data?.event.branch_point_panel).toBe(12);
  });
});
