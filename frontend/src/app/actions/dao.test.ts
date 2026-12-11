import { describe, it, expect, vi } from "vitest";
import {
  createDaoProposalAction,
  castDaoVoteAction,
  fetchDaoProposalsAction,
} from "./dao";

vi.mock("@/core/clients/dao-governance", () => ({
  createDaoProposal: vi.fn().mockResolvedValue({
    data: {
      id: "prop-xyz",
      creator_id: "user-1",
      title: "New Anime Arc",
      description: "Lore arc description",
      category: "CANONICAL_ARC",
    },
    error: null,
  }),
  castDaoVote: vi.fn().mockResolvedValue({
    data: {
      id: "vote-xyz",
      proposal_id: "prop-xyz",
      user_id: "user-1",
      vote_choice: "FOR",
      voting_power: 1,
    },
    error: null,
  }),
  getDaoProposals: vi.fn().mockResolvedValue({
    data: [
      {
        id: "prop-xyz",
        title: "New Anime Arc",
      },
    ],
    error: null,
  }),
}));

describe("DAO Server Actions", () => {
  it("creates a proposal from form data", async () => {
    const fd = new FormData();
    fd.append("creatorId", "user-1");
    fd.append("title", "New Anime Arc");
    fd.append("description", "Lore arc description");

    const res = await createDaoProposalAction(fd);
    expect(res.success).toBe(true);
    expect(res.proposal?.id).toBe("prop-xyz");
  });

  it("fails if required fields are missing", async () => {
    const fd = new FormData();
    const res = await createDaoProposalAction(fd);
    expect(res.success).toBe(false);
    expect(res.error).toBe("Creator ID, title, and description are required");
  });

  it("casts a vote from form data", async () => {
    const fd = new FormData();
    fd.append("proposalId", "prop-xyz");
    fd.append("userId", "user-1");
    fd.append("voteChoice", "FOR");

    const res = await castDaoVoteAction(fd);
    expect(res.success).toBe(true);
    expect(res.vote?.vote_choice).toBe("FOR");
  });

  it("fetches DAO proposals", async () => {
    const res = await fetchDaoProposalsAction();
    expect(res.success).toBe(true);
    expect(res.proposals).toHaveLength(1);
  });
});
