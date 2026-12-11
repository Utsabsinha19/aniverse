import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  registerSovereignFranchise,
  getSovereignFranchiseLedgers,
  calculateWatcherYieldPayout,
} from "./sovereign-franchise";

const mockInsert = vi.fn();
const mockSelect = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "sovereign_franchise_ledgers") {
        return {
          insert: mockInsert,
          select: mockSelect,
        };
      }
      return {};
    },
  }),
}));

describe("Sovereign Franchise Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calculates watcher yield dividends accurately based on watch hours", () => {
    const payout = calculateWatcherYieldPayout(500000, 1000, 100000);
    // Yield pool is 10% = 50,000. User has 1000 / 100000 = 1% of the hours. Payout = 500
    expect(payout.payoutUsd).toBe(500);
    expect(payout.communitySharePercentage).toBe(1);
    expect(payout.verifiedWatchHours).toBe(1000);
  });

  it("registers a sovereign franchise ledger in database", async () => {
    const fakeRow = {
      id: "fc-101",
      franchise_name: "Neo Cyber Anime Syndicate",
      autonomous_treasury_balance: 750000,
      total_episodes_generated: 12,
      governance_state: {
        status: "AUTONOMOUS_EXPANSION",
        aiDirectorModel: "AniShowrunner-v24-Neural",
        merchandisingEnabled: true,
        activeStakersCount: 1420,
      },
    };

    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({ data: fakeRow, error: null }),
      }),
    });

    const res = await registerSovereignFranchise({
      franchiseName: "Neo Cyber Anime Syndicate",
      initialTreasuryBalance: 750000,
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("fc-101");
    expect(res.data?.autonomous_treasury_balance).toBe(750000);
  });

  it("retrieves sovereign franchise ledgers", async () => {
    const fakeLedgers = [
      { id: "fc-1", franchise_name: "Franchise 1", autonomous_treasury_balance: 500000 },
    ];

    mockSelect.mockReturnValue({
      order: vi.fn().mockResolvedValue({ data: fakeLedgers, error: null }),
    });

    const res = await getSovereignFranchiseLedgers();
    expect(res.error).toBeNull();
    expect(res.data?.length).toBe(1);
  });
});
