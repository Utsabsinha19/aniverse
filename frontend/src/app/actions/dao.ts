"use server";

import {
  createDaoProposal,
  castDaoVote,
  getDaoProposals,
  DaoProposal,
  DaoVote,
  DaoProposalCategory,
} from "@/core/clients/dao-governance";

export async function createDaoProposalAction(formData: FormData): Promise<{
  success: boolean;
  proposal?: DaoProposal;
  error?: string;
}> {
  try {
    const creatorId = formData.get("creatorId") as string;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const category = (formData.get("category") as DaoProposalCategory) || "CANONICAL_ARC";
    const targetProjectId = (formData.get("targetProjectId") as string) || undefined;

    if (!creatorId || !title || !description) {
      return { success: false, error: "Creator ID, title, and description are required" };
    }

    const { data, error } = await createDaoProposal({
      creatorId,
      title,
      description,
      category,
      targetProjectId,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to create proposal" };
    }

    return { success: true, proposal: data };
  } catch (err: any) {
    return { success: false, error: err.message || "Internal server error" };
  }
}

export async function castDaoVoteAction(formData: FormData): Promise<{
  success: boolean;
  vote?: DaoVote;
  error?: string;
}> {
  try {
    const proposalId = formData.get("proposalId") as string;
    const userId = formData.get("userId") as string;
    const voteChoice = formData.get("voteChoice") as "FOR" | "AGAINST" | "ABSTAIN";
    const votingPowerStr = formData.get("votingPower") as string;
    const votingPower = votingPowerStr ? parseFloat(votingPowerStr) : 1.0;

    if (!proposalId || !userId || !voteChoice) {
      return { success: false, error: "Proposal ID, user ID, and vote choice are required" };
    }

    const { data, error } = await castDaoVote({
      proposalId,
      userId,
      voteChoice,
      votingPower,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to cast vote" };
    }

    return { success: true, vote: data };
  } catch (err: any) {
    return { success: false, error: err.message || "Internal server error" };
  }
}

export async function fetchDaoProposalsAction(): Promise<{
  success: boolean;
  proposals?: DaoProposal[];
  error?: string;
}> {
  try {
    const { data, error } = await getDaoProposals();
    if (error) return { success: false, error: error.message };
    return { success: true, proposals: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
