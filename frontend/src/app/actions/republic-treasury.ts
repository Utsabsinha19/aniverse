"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  getTreasuryLedger,
  createRepublicProposal,
  fetchRepublicProposals,
  disburseGrantFunding,
  calculateComputeGrantEquivalents,
  SovereignTreasuryLedger,
  CreatorRepublicProposal,
  ComputeGrantBreakdown,
} from "@/core/clients/republic-treasury";

export async function submitRepublicProposalAction(
  formData: FormData
): Promise<{
  success: boolean;
  proposal?: CreatorRepublicProposal;
  computeEquivalents?: ComputeGrantBreakdown;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const title = (formData.get("title") as string) || "";
    const grantRequestUsd = parseFloat((formData.get("grantRequestUsd") as string) || "5000");

    if (!title) return { success: false, error: "Proposal title is required" };

    const { data, error } = await createRepublicProposal({
      proposerId: user.id,
      title,
      grantRequestUsd,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to submit proposal" };
    }

    const computeEquivalents = calculateComputeGrantEquivalents(grantRequestUsd);

    try {
      revalidateTag("republic-proposals");
    } catch {
      // Safe fallback
    }

    return {
      success: true,
      proposal: data,
      computeEquivalents,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to submit proposal" };
  }
}

export async function disburseGrantAction(
  proposalId: string,
  amountUsd: number
): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    if (!proposalId) return { success: false, error: "Proposal ID is required" };
    const { success, error } = await disburseGrantFunding(proposalId, amountUsd);
    if (error) return { success: false, error: error.message };

    try {
      revalidateTag("republic-proposals");
      revalidateTag("republic-treasury");
    } catch {
      // Safe fallback
    }

    return { success };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to disburse grant" };
  }
}

export async function fetchTreasuryOverviewAction(): Promise<{
  success: boolean;
  ledger?: SovereignTreasuryLedger | null;
  proposals?: CreatorRepublicProposal[];
  error?: string;
}> {
  try {
    const [ledgerRes, proposalsRes] = await Promise.all([
      getTreasuryLedger(),
      fetchRepublicProposals(),
    ]);

    if (ledgerRes.error) return { success: false, error: ledgerRes.error.message };

    return {
      success: true,
      ledger: ledgerRes.data,
      proposals: proposalsRes.data || [],
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch treasury overview" };
  }
}
