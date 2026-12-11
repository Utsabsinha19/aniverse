import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  registerSovereignFranchiseAction,
  fetchSovereignFranchisesAction,
} from "./sovereign-franchise";

const mockGetUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

vi.mock("@/core/clients/sovereign-franchise", () => ({
  registerSovereignFranchise: vi.fn().mockImplementation(async (params) => {
    if (params.franchiseName === "error") {
      return { data: null, error: new Error("DB failure") };
    }
    return {
      data: {
        id: "fc-999",
        franchise_name: params.franchiseName,
        autonomous_treasury_balance: params.initialTreasuryBalance || 500000,
        total_episodes_generated: 12,
        governance_state: {
          status: "AUTONOMOUS_EXPANSION",
          aiDirectorModel: "AniShowrunner-v24-Neural",
          merchandisingEnabled: true,
          activeStakersCount: 1420,
        },
      },
      error: null,
    };
  }),
  getSovereignFranchiseLedgers: vi.fn().mockImplementation(async () => ({
    data: [
      {
        id: "fc-999",
        franchise_name: "Cyber Samurai DAO",
        autonomous_treasury_balance: 750000,
      },
    ],
    error: null,
  })),
  calculateWatcherYieldPayout: vi.fn().mockReturnValue({
    viewerId: "current_authenticated_viewer",
    verifiedWatchHours: 12.5,
    communitySharePercentage: 0.01,
    payoutUsd: 75.0,
  }),
}));

describe("Sovereign Franchise Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers a sovereign franchise for authenticated user", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-alpha" } },
    });

    const fd = new FormData();
    fd.append("franchiseName", "Cyber Samurai DAO");
    fd.append("initialTreasury", "750000");

    const res = await registerSovereignFranchiseAction(fd);
    expect(res.success).toBe(true);
    expect(res.franchise?.id).toBe("fc-999");
    expect(res.franchise?.autonomous_treasury_balance).toBe(750000);
  });

  it("fails registration when user is unauthorized", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
    });

    const fd = new FormData();
    fd.append("franchiseName", "Cyber Samurai DAO");

    const res = await registerSovereignFranchiseAction(fd);
    expect(res.success).toBe(false);
    expect(res.error).toBe("Unauthorized");
  });

  it("fetches list of sovereign franchises and sample watcher yield", async () => {
    const res = await fetchSovereignFranchisesAction();
    expect(res.success).toBe(true);
    expect(res.franchises?.length).toBe(1);
    expect(res.sampleYield?.payoutUsd).toBe(75.0);
  });
});
