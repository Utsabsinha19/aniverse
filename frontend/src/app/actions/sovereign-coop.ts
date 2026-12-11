"use server";

import {
  getSovereignTokenState,
  stakeSovereignTokens,
  calculateStakingYield,
  SovereignCoopTokenState,
  StakingYieldCalculation,
} from "@/core/clients/sovereign-coop";

export async function stakeSovereignTokensAction(
  formData: FormData
): Promise<{
  success: boolean;
  state?: SovereignCoopTokenState;
  yieldCalc?: StakingYieldCalculation;
  error?: string;
}> {
  try {
    const userId = formData.get("userId") as string;
    const amountStr = formData.get("amount") as string;

    if (!userId) {
      return { success: false, error: "User ID is required" };
    }

    const amount = parseFloat(amountStr || "50.0");
    const { data, error } = await stakeSovereignTokens(userId, amount);

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to stake sovereign tokens" };
    }

    const yieldCalc = calculateStakingYield(data.staked_amount, data.reward_yield_apr);

    return {
      success: true,
      state: data,
      yieldCalc,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Internal server error" };
  }
}

export async function fetchSovereignStakeAction(
  userId: string
): Promise<{
  success: boolean;
  state?: SovereignCoopTokenState | null;
  error?: string;
}> {
  try {
    if (!userId) return { success: false, error: "User ID is required" };
    const { data, error } = await getSovereignTokenState(userId);
    if (error) return { success: false, error: error.message };
    return { success: true, state: data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
