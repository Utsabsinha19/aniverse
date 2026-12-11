import { describe, it, expect, vi } from "vitest";
import {
  generateZkOwnershipProof,
  calculateStreamingRoyaltyPayout,
  getZkIpExchanges,
  createFractionalListing,
} from "./zk-exchange";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockResolvedValue({
      data: [
        {
          id: "zk-ex-1",
          project_id: "p-singularity",
          investor_id: "inv-1",
          fractional_shares_percentage: 5.0,
          zk_ownership_proof: "zk-snark-ip-abc",
          share_price_usd: 15.0,
        },
      ],
      error: null,
    }),
    insert: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "zk-ex-new",
        project_id: "p-singularity",
        investor_id: "inv-1",
        fractional_shares_percentage: 10.0,
        zk_ownership_proof: "zk-snark-ip-xyz",
        share_price_usd: 20.0,
      },
      error: null,
    }),
  });

  return {
    createClient: () => ({
      from: mockFrom,
    }),
  };
});

describe("AniExchange ZK Ledger Client", () => {
  it("generates deterministic ZK ownership proof string", () => {
    const proof = generateZkOwnershipProof("p-1", "inv-1", 5.0);
    expect(proof).toContain("zk-snark-ip-");
    expect(proof.length).toBeGreaterThan(12);
  });

  it("calculates streaming royalty payouts accurately", () => {
    const res = calculateStreamingRoyaltyPayout(100000, 5.0); // 5% of ₹100k
    expect(res.payoutUsd).toBe(5000);
    expect(res.sharesPercentage).toBe(5.0);
  });

  it("fetches active ZK IP listings", async () => {
    const { data, error } = await getZkIpExchanges("p-singularity");
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].fractional_shares_percentage).toBe(5.0);
  });

  it("creates fractional IP listing", async () => {
    const { data, error } = await createFractionalListing({
      projectId: "p-singularity",
      investorId: "inv-1",
      fractionalSharesPercentage: 10.0,
      sharePriceUsd: 20.0,
    });
    expect(error).toBeNull();
    expect(data?.id).toBe("zk-ex-new");
  });
});
