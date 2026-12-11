"use server";

import {
  getZkIpExchanges,
  createFractionalListing,
  calculateStreamingRoyaltyPayout,
  ZkIpExchange,
} from "@/core/clients/zk-exchange";

export async function createFractionalIpListingAction(
  formData: FormData
): Promise<{
  success: boolean;
  listing?: ZkIpExchange;
  error?: string;
}> {
  try {
    const projectId = formData.get("projectId") as string;
    const investorId = formData.get("investorId") as string;
    const sharesStr = formData.get("sharesPercentage") as string;
    const priceStr = formData.get("sharePriceUsd") as string;

    if (!projectId || !investorId) {
      return { success: false, error: "projectId and investorId are required" };
    }

    const sharesPercentage = parseFloat(sharesStr || "1.0");
    const sharePriceUsd = priceStr ? parseFloat(priceStr) : 10.0;

    const { data, error } = await createFractionalListing({
      projectId,
      investorId,
      fractionalSharesPercentage: sharesPercentage,
      sharePriceUsd,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to create fractional listing" };
    }

    return { success: true, listing: data };
  } catch (err: any) {
    return { success: false, error: err.message || "Internal server error" };
  }
}

export async function fetchZkIpExchangesAction(
  projectId?: string
): Promise<{
  success: boolean;
  listings?: ZkIpExchange[];
  error?: string;
}> {
  try {
    const { data, error } = await getZkIpExchanges(projectId);
    if (error) return { success: false, error: error.message };
    return { success: true, listings: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
