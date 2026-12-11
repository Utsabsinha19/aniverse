"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  getProjectZkVault,
  createZkIpVault,
  executeRoyaltyPayout,
  calculateFractionalSharesDistribution,
  ZkIpVault,
  IpRoyaltyPayout,
  FractionalStakeholder,
} from "@/core/clients/zk-vaults";

export async function initializeProjectVaultAction(
  formData: FormData
): Promise<{
  success: boolean;
  vault?: ZkIpVault;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const projectId = formData.get("projectId") as string;
    const initialDeposit = parseFloat((formData.get("initialDeposit") as string) || "0.0");

    if (!projectId) return { success: false, error: "Project ID is required" };

    const { data, error } = await createZkIpVault(projectId, initialDeposit);
    if (error || !data) return { success: false, error: error?.message || "Failed to create ZK vault" };

    try {
      revalidateTag(`zk-vault-${projectId}`);
    } catch {
      // Safe fallback
    }

    return { success: true, vault: data };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to initialize vault" };
  }
}

export async function executeVaultPayoutAction(
  formData: FormData
): Promise<{
  success: boolean;
  payout?: IpRoyaltyPayout;
  distribution?: FractionalStakeholder[];
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const vaultId = formData.get("vaultId") as string;
    const recipientId = (formData.get("recipientId") as string) || user.id;
    const amount = parseFloat((formData.get("amount") as string) || "100.0");

    if (!vaultId) return { success: false, error: "Vault ID is required" };

    const { data, error } = await executeRoyaltyPayout({
      vaultId,
      recipientId,
      amount,
    });

    if (error || !data) return { success: false, error: error?.message || "Payout execution failed" };

    const distribution = calculateFractionalSharesDistribution(amount);

    return {
      success: true,
      payout: data,
      distribution,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to execute payout" };
  }
}

export async function fetchVaultDetailsAction(
  projectId: string
): Promise<{
  success: boolean;
  vault?: ZkIpVault | null;
  distribution?: FractionalStakeholder[];
  error?: string;
}> {
  try {
    if (!projectId) return { success: false, error: "Project ID is required" };

    const { data, error } = await getProjectZkVault(projectId);
    if (error) return { success: false, error: error.message };

    const distribution = data ? calculateFractionalSharesDistribution(data.total_royalty_balance) : [];

    return { success: true, vault: data, distribution };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch vault details" };
  }
}
