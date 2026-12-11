import { describe, it, expect, vi } from "vitest";
import {
  getDaoProposals,
  createDaoProposal,
  castDaoVote,
  calculateMicroEquityDistribution,
} from "./dao-governance";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockResolvedValue({
      data: [
        {
          id: "prop-1",
          creator_id: "creator-a",
          title: "Canonize Uprising Arc",
          description: "Authorize chapter 12-24",
          category: "CANONICAL_ARC",
          quorum_threshold: 50,
          status: "ACTIVE",
          votes_for: 30,
          votes_against: 2,
        },
      ],
      error: null,
    }),
    insert: vi.fn().mockReturnThis(),
    upsert: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "vote-1",
        proposal_id: "prop-1",
        user_id: "user-voter",
        vote_choice: "FOR",
        voting_power: 1,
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

describe("AniDAO Governance Client Engine", () => {
  it("calculates micro-equity distributions accurately", () => {
    const creators = [
      { creatorId: "c1", points: 60 },
      { creatorId: "c2", points: 40 },
    ];
    const distribution = calculateMicroEquityDistribution(1000, creators);
    expect(distribution).toHaveLength(2);
    expect(distribution[0].payoutUsd).toBe(600);
    expect(distribution[0].sharePercentage).toBe(60);
    expect(distribution[1].payoutUsd).toBe(400);
    expect(distribution[1].sharePercentage).toBe(40);
  });

  it("fetches active proposals", async () => {
    const { data, error } = await getDaoProposals("ACTIVE");
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].category).toBe("CANONICAL_ARC");
  });

  it("casts a DAO vote", async () => {
    const { data, error } = await castDaoVote({
      proposalId: "prop-1",
      userId: "user-voter",
      voteChoice: "FOR",
    });
    expect(error).toBeNull();
    expect(data?.vote_choice).toBe("FOR");
  });
});
