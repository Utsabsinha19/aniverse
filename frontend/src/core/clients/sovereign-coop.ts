/**
 * AniVerse V21 — AniSovereign Token Client
 * Sovereign Creator Co-Op Governance, zero-knowledge staking ledger, and automated micro-equity yields.
 */

import { createClient } from "./supabase";

export interface SovereignCoopTokenState {
  id: string;
  user_id: string;
  token_balance: number;
  staked_amount: number;
  reward_yield_apr: number;
  created_at?: string;
}

export interface StakingYieldCalculation {
  stakedAmount: number;
  annualRewardTokens: number;
  dailyRewardTokens: number;
  aprPercent: number;
  projectedThirtyDayGain: number;
}

/**
 * Retrieves the sovereign co-op token and staking state for a user.
 */
export async function getSovereignTokenState(
  userId: string
): Promise<{ data: SovereignCoopTokenState | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("sovereign_coop_tokens")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      if (error.code === "PGRST116" || error.message?.includes("0 rows")) {
        // Return default state if not initialized
        return {
          data: {
            id: "default",
            user_id: userId,
            token_balance: 500.0,
            staked_amount: 100.0,
            reward_yield_apr: 14.5,
          },
          error: null,
        };
      }
      throw error;
    }
    return { data: data as SovereignCoopTokenState, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Stakes an amount of creator co-op tokens into the governance pool.
 */
export async function stakeSovereignTokens(
  userId: string,
  amount: number
): Promise<{ data: SovereignCoopTokenState | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const safeAmount = Math.max(0, amount);

    const { data: existing } = await supabase
      .from("sovereign_coop_tokens")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (!existing) {
      const { data, error } = await supabase
        .from("sovereign_coop_tokens")
        .insert({
          user_id: userId,
          token_balance: Math.max(0, 500 - safeAmount),
          staked_amount: safeAmount,
          reward_yield_apr: 14.5,
        })
        .select()
        .single();

      if (error) throw error;
      return { data: data as SovereignCoopTokenState, error: null };
    } else {
      const newStaked = (existing.staked_amount || 0) + safeAmount;
      const newBalance = Math.max(0, (existing.token_balance || 0) - safeAmount);

      const { data, error } = await supabase
        .from("sovereign_coop_tokens")
        .update({
          staked_amount: newStaked,
          token_balance: newBalance,
        })
        .eq("user_id", userId)
        .select()
        .single();

      if (error) throw error;
      return { data: data as SovereignCoopTokenState, error: null };
    }
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Calculates staking APR reward yields across custom time horizons.
 */
export function calculateStakingYield(
  stakedAmount: number,
  aprPercent: number = 14.5,
  daysStaked: number = 30
): StakingYieldCalculation {
  const safeStaked = Math.max(0, stakedAmount);
  const annualReward = safeStaked * (aprPercent / 100);
  const dailyReward = annualReward / 365;
  const periodGain = dailyReward * daysStaked;

  return {
    stakedAmount: safeStaked,
    annualRewardTokens: Math.round(annualReward * 100) / 100,
    dailyRewardTokens: Math.round(dailyReward * 1000) / 1000,
    aprPercent,
    projectedThirtyDayGain: Math.round(periodGain * 100) / 100,
  };
}
