import { describe, it, expect, vi } from "vitest";
import {
  calculateStakingYield,
  getSovereignTokenState,
  stakeSovereignTokens,
} from "./sovereign-coop";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "sov-1",
        user_id: "user-1",
        token_balance: 400.0,
        staked_amount: 100.0,
        reward_yield_apr: 14.5,
      },
      error: null,
    }),
    update: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
  });

  return {
    createClient: () => ({
      from: mockFrom,
    }),
  };
});

describe("AniSovereign Token Client", () => {
  it("calculates staking APR yields across daily and annual horizons", () => {
    const calc = calculateStakingYield(1000, 14.5, 30);
    expect(calc.stakedAmount).toBe(1000);
    expect(calc.annualRewardTokens).toBe(145);
    expect(calc.projectedThirtyDayGain).toBeGreaterThan(11);
    expect(calc.dailyRewardTokens).toBeGreaterThan(0.39);
  });

  it("fetches sovereign token state for user", async () => {
    const { data, error } = await getSovereignTokenState("user-1");
    expect(error).toBeNull();
    expect(data?.token_balance).toBe(400);
    expect(data?.staked_amount).toBe(100);
  });

  it("stakes tokens into sovereign co-op pool", async () => {
    const { data, error } = await stakeSovereignTokens("user-1", 50);
    expect(error).toBeNull();
  });
});
