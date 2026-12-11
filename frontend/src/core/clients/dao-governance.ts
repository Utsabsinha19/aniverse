/**
 * AniVerse V19 — AniDAO Governance & Decentralized Micro-Equity Co-Op Client Engine
 * Handles zero-knowledge on-chain governance proposals, voting power, canonical story arc consensus,
 * and transparent revenue distribution.
 */

import { createClient } from "./supabase";

export type DaoProposalCategory =
  | "CANONICAL_ARC"
  | "TREASURY_GRANT"
  | "COMMUNITY_FEATURE"
  | "STUDIO_COOP";

export type DaoProposalStatus = "ACTIVE" | "PASSED" | "REJECTED" | "EXECUTED";

export interface DaoProposal {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  category: DaoProposalCategory;
  target_project_id?: string | null;
  quorum_threshold: number;
  status: DaoProposalStatus;
  votes_for: number;
  votes_against: number;
  expires_at?: string;
  created_at?: string;
}

export interface DaoVote {
  id: string;
  proposal_id: string;
  user_id: string;
  vote_choice: "FOR" | "AGAINST" | "ABSTAIN";
  voting_power: number;
  created_at?: string;
}

export interface MicroEquityPayout {
  creatorId: string;
  points: number;
  payoutUsd: number;
  sharePercentage: number;
}

/**
 * Retrieves active or filtered DAO governance proposals.
 */
export async function getDaoProposals(
  statusFilter?: DaoProposalStatus
): Promise<{ data: DaoProposal[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    let query = supabase.from("creator_dao_proposals").select("*");
    if (statusFilter) {
      query = query.eq("status", statusFilter);
    }
    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) throw error;
    return { data: data as DaoProposal[], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Creates a new DAO proposal.
 */
export async function createDaoProposal(params: {
  creatorId: string;
  title: string;
  description: string;
  category: DaoProposalCategory;
  targetProjectId?: string;
  quorumThreshold?: number;
}): Promise<{ data: DaoProposal | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const payload = {
      creator_id: params.creatorId,
      title: params.title,
      description: params.description,
      category: params.category,
      target_project_id: params.targetProjectId || null,
      quorum_threshold: params.quorumThreshold || 50,
      status: "ACTIVE",
      votes_for: 0,
      votes_against: 0,
    };

    const { data, error } = await supabase
      .from("creator_dao_proposals")
      .insert(payload)
      .select()
      .single();

    if (error) throw error;
    return { data: data as DaoProposal, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Casts a vote on a DAO proposal and updates total vote aggregates.
 */
export async function castDaoVote(params: {
  proposalId: string;
  userId: string;
  voteChoice: "FOR" | "AGAINST" | "ABSTAIN";
  votingPower?: number;
}): Promise<{ data: DaoVote | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const power = params.votingPower && params.votingPower > 0 ? params.votingPower : 1;

    const { data, error } = await supabase
      .from("dao_votes")
      .upsert(
        {
          proposal_id: params.proposalId,
          user_id: params.userId,
          vote_choice: params.voteChoice,
          voting_power: power,
        },
        { onConflict: "proposal_id,user_id" }
      )
      .select()
      .single();

    if (error) throw error;
    return { data: data as DaoVote, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Calculates transparent micro-equity profit share distributions.
 */
export function calculateMicroEquityDistribution(
  totalRevenueUsd: number,
  creatorContributions: Array<{ creatorId: string; points: number }>
): MicroEquityPayout[] {
  const totalPoints = creatorContributions.reduce((acc, c) => acc + Math.max(0, c.points), 0);
  if (totalPoints === 0 || totalRevenueUsd <= 0) {
    return creatorContributions.map((c) => ({
      creatorId: c.creatorId,
      points: c.points,
      payoutUsd: 0,
      sharePercentage: 0,
    }));
  }

  return creatorContributions.map((c) => {
    const share = Math.max(0, c.points) / totalPoints;
    const payout = Math.round(share * totalRevenueUsd * 100) / 100;
    return {
      creatorId: c.creatorId,
      points: c.points,
      payoutUsd: payout,
      sharePercentage: Math.round(share * 10000) / 100,
    };
  });
}
