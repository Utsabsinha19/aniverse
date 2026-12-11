/**
 * AniVerse V20 — AniExchange ZK Ledger Client
 * Fractional IP investment, zero-knowledge smart licensing contracts, and programmatic royalty distribution.
 */

import { createClient } from "./supabase";

export interface ZkIpExchange {
  id: string;
  project_id: string;
  investor_id: string;
  fractional_shares_percentage: number;
  zk_ownership_proof: string;
  share_price_usd: number;
  created_at?: string;
}

export interface ZkProofVerification {
  isValid: boolean;
  proofHash: string;
  timestamp: string;
}

/**
 * Retrieves fractional IP exchange listings or holdings.
 */
export async function getZkIpExchanges(
  projectId?: string
): Promise<{ data: ZkIpExchange[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    let query = supabase.from("zk_ip_exchanges").select("*");
    if (projectId) {
      query = query.eq("project_id", projectId);
    }
    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) throw error;
    return { data: data as ZkIpExchange[], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Generates simulated Zero-Knowledge SNARK ownership proof for fractional IP holding.
 */
export function generateZkOwnershipProof(
  projectId: string,
  investorId: string,
  sharesPercentage: number
): string {
  const payload = `${projectId}:${investorId}:${sharesPercentage}:${Date.now()}`;
  let hash = 0;
  for (let i = 0; i < payload.length; i++) {
    hash = (hash << 5) - hash + payload.charCodeAt(i);
    hash |= 0;
  }
  return `zk-snark-ip-${Math.abs(hash).toString(16).padStart(12, "0")}`;
}

/**
 * Creates or purchases a fractional IP share on the AniExchange ZK ledger.
 */
export async function createFractionalListing(params: {
  projectId: string;
  investorId: string;
  fractionalSharesPercentage: number;
  sharePriceUsd?: number;
}): Promise<{ data: ZkIpExchange | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const zkProof = generateZkOwnershipProof(
      params.projectId,
      params.investorId,
      params.fractionalSharesPercentage
    );

    const payload = {
      project_id: params.projectId,
      investor_id: params.investorId,
      fractional_shares_percentage: Math.min(100, Math.max(0.1, params.fractionalSharesPercentage)),
      zk_ownership_proof: zkProof,
      share_price_usd: params.sharePriceUsd || 10.0,
    };

    const { data, error } = await supabase
      .from("zk_ip_exchanges")
      .insert(payload)
      .select()
      .single();

    if (error) throw error;
    return { data: data as ZkIpExchange, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Computes programmatic streaming royalty payout based on fractional shares.
 */
export function calculateStreamingRoyaltyPayout(
  totalStreamingRevenueUsd: number,
  sharesPercentage: number
): { payoutUsd: number; sharesPercentage: number } {
  const safePercent = Math.min(100, Math.max(0, sharesPercentage));
  const payout = Math.round((totalStreamingRevenueUsd * (safePercent / 100)) * 100) / 100;
  return {
    payoutUsd: payout,
    sharesPercentage: safePercent,
  };
}
