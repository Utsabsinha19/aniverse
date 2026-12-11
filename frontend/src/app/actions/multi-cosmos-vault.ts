"use server";

import { createClient } from "@/lib/supabase/server";
import {
  createMultiCosmosIdentityVault,
  getMultiCosmosVault,
  verifyAntiProbingShield,
  MultiCosmosIdentityVault,
  PrivacyTier,
  AntiProbingShieldStatus,
} from "@/core/clients/multi-cosmos-vault";

export async function createMultiCosmosVaultAction(
  formData: FormData
): Promise<{
  success: boolean;
  vault?: MultiCosmosIdentityVault;
  shieldStatus?: AntiProbingShieldStatus;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const privacyTier = (formData.get("privacyTier") as PrivacyTier) || "QUANTUM_ENCRYPTED";

    const { data, error } = await createMultiCosmosIdentityVault({
      userId: user.id,
      privacyTier,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to create identity vault" };
    }

    const shieldStatus = verifyAntiProbingShield(data.zk_brainwave_hash);

    return {
      success: true,
      vault: data,
      shieldStatus,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to initialize vault" };
  }
}

export async function fetchMultiCosmosVaultAction(): Promise<{
  success: boolean;
  vault?: MultiCosmosIdentityVault | null;
  shieldStatus?: AntiProbingShieldStatus;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const { data, error } = await getMultiCosmosVault(user.id);
    if (error) return { success: false, error: error.message };

    const shieldStatus = data ? verifyAntiProbingShield(data.zk_brainwave_hash) : undefined;

    return {
      success: true,
      vault: data,
      shieldStatus,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch identity vault" };
  }
}
