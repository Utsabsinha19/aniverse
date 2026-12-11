import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  stakeSovereignTokensAction,
  fetchSovereignStakeAction,
} from "./sovereign-coop";

vi.mock("@/core/clients/sovereign-coop", () => ({
  calculateStakingYield: vi.fn().mockImplementation((principal: number, apr: number) => ({
    stakedAmount: principal,
    annualRewardTokens: principal * apr,
    dailyRewardTokens: (principal * apr) / 365,
    aprPercent: apr * 100,
    projectedThirtyDayGain: ((principal * apr) / 365) * 30,
  })),
  stakeSovereignTokens: vi.fn().mockImplementation(async (userId: string, amount: number) => {
    if (userId === "db-error-user") {
      return { data: null, error: new Error("Insufficient token balance or DB lock") };
    }
    return {
      data: {
        id: "sovereign-stake-1",
        user_id: userId,
        token_balance: 500.0,
        staked_amount: 150.0 + amount,
        reward_yield_apr: 0.142,
        created_at: new Date().toISOString(),
      },
      error: null,
    };
  }),
  getSovereignTokenState: vi.fn().mockImplementation(async (userId: string) => {
    if (userId === "db-error-user") {
      return { data: null, error: new Error("Failed to retrieve sovereign state") };
    }
    return {
      data: {
        id: "sovereign-stake-1",
        user_id: userId,
        token_balance: 500.0,
        staked_amount: 200.0,
        reward_yield_apr: 0.142,
        created_at: new Date().toISOString(),
      },
      error: null,
    };
  }),
}));

describe("Sovereign Co-Op Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("stakeSovereignTokensAction", () => {
    it("successfully processes token stake and returns yield calculation", async () => {
      const formData = new FormData();
      formData.append("userId", "user-creator-77");
      formData.append("amount", "100.0");

      const res = await stakeSovereignTokensAction(formData);
      expect(res.success).toBe(true);
      expect(res.state?.staked_amount).toBe(250.0);
      expect(res.yieldCalc?.aprPercent).toBe(14.2);
    });

    it("fails when userId is missing", async () => {
      const formData = new FormData();
      formData.append("amount", "50");

      const res = await stakeSovereignTokensAction(formData);
      expect(res.success).toBe(false);
      expect(res.error).toBe("User ID is required");
    });

    it("handles staking errors from client engine", async () => {
      const formData = new FormData();
      formData.append("userId", "db-error-user");
      formData.append("amount", "100");

      const res = await stakeSovereignTokensAction(formData);
      expect(res.success).toBe(false);
      expect(res.error).toBe("Insufficient token balance or DB lock");
    });
  });

  describe("fetchSovereignStakeAction", () => {
    it("returns staking state for a valid user", async () => {
      const res = await fetchSovereignStakeAction("user-creator-77");
      expect(res.success).toBe(true);
      expect(res.state?.token_balance).toBe(500.0);
      expect(res.state?.staked_amount).toBe(200.0);
    });

    it("fails when userId is missing", async () => {
      const res = await fetchSovereignStakeAction("");
      expect(res.success).toBe(false);
      expect(res.error).toBe("User ID is required");
    });

    it("handles db error gracefully", async () => {
      const res = await fetchSovereignStakeAction("db-error-user");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Failed to retrieve sovereign state");
    });
  });
});
