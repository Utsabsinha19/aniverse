"use server";

import { revalidateTag } from "next/cache";
import { getUser } from "@/core/clients/supabase-server";
import {
  createBranchingNode,
  getBranchingNodes,
  distributeRoyaltyPayment,
  getCreatorRoyalties,
  getCreatorCoopTokens,
  type CoopBranchingNode,
  type CreatorRoyalty,
  type CreatorCoopToken,
} from "@/core/clients/creator-coop";

/**
 * Creates a community storyline fork branch at a specific chapter node.
 */
export async function forkStorylineBranchAction(params: {
  parentMangaId: string;
  branchName: string;
  forkChapter?: number;
}): Promise<{ success: boolean; branch?: CoopBranchingNode; error?: string }> {
  try {
    const user = await getUser();
    const userId = user?.id || "usr-demo-01";

    if (!params.branchName.trim()) {
      return { success: false, error: "branchName is required" };
    }

    const branch = await createBranchingNode({
      parentMangaId: params.parentMangaId,
      forkedByUserId: userId,
      branchName: params.branchName,
      forkChapter: params.forkChapter,
    });

    try {
      revalidateTag(`manga-branches-${params.parentMangaId}`);
    } catch {
      // Revalidation warning
    }

    return { success: true, branch };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fork branch" };
  }
}

/**
 * Distributes automated royalties to creators.
 */
export async function distributeCreatorRoyaltiesAction(params: {
  creatorId: string;
  amountUsd: number;
  mangaTitle?: string;
}): Promise<{ success: boolean; royalty?: CreatorRoyalty; error?: string }> {
  try {
    const royalty = await distributeRoyaltyPayment(params);
    try {
      revalidateTag(`creator-royalties-${params.creatorId}`);
    } catch {
      // Revalidation warning
    }
    return { success: true, royalty };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to distribute royalty" };
  }
}

/**
 * Fetches creator co-op governance tokens and voting power.
 */
export async function getCreatorCoopTokensAction(): Promise<CreatorCoopToken> {
  const user = await getUser();
  const userId = user?.id || "usr-demo-01";
  return await getCreatorCoopTokens(userId);
}

/**
 * Retrieves community branches for a story graph.
 */
export async function getBranchingNodesAction(
  mangaId: string
): Promise<CoopBranchingNode[]> {
  return await getBranchingNodes(mangaId);
}

/**
 * Retrieves royalties for creator dashboard.
 */
export async function getCreatorRoyaltiesAction(): Promise<CreatorRoyalty[]> {
  const user = await getUser();
  const userId = user?.id || "usr-demo-01";
  return await getCreatorRoyalties(userId);
}
