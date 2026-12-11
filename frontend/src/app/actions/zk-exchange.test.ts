import { describe, it, expect, vi } from "vitest";
import {
  createFractionalIpListingAction,
  fetchZkIpExchangesAction,
} from "./zk-exchange";

vi.mock("@/core/clients/zk-exchange", () => ({
  createFractionalListing: vi.fn().mockResolvedValue({
    data: {
      id: "listing-1",
      project_id: "p-1",
      investor_id: "inv-1",
      fractional_shares_percentage: 5.0,
      zk_ownership_proof: "zk-proof-123",
      share_price_usd: 10.0,
    },
    error: null,
  }),
  getZkIpExchanges: vi.fn().mockResolvedValue({
    data: [
      {
        id: "listing-1",
        project_id: "p-1",
        fractional_shares_percentage: 5.0,
      },
    ],
    error: null,
  }),
}));

describe("ZK Exchange Server Actions", () => {
  it("creates a fractional listing from form data", async () => {
    const fd = new FormData();
    fd.append("projectId", "p-1");
    fd.append("investorId", "inv-1");
    fd.append("sharesPercentage", "5.0");

    const res = await createFractionalIpListingAction(fd);
    expect(res.success).toBe(true);
    expect(res.listing?.id).toBe("listing-1");
    expect(res.listing?.zk_ownership_proof).toBe("zk-proof-123");
  });

  it("fails if required fields are missing", async () => {
    const fd = new FormData();
    const res = await createFractionalIpListingAction(fd);
    expect(res.success).toBe(false);
    expect(res.error).toBe("projectId and investorId are required");
  });

  it("fetches active ZK IP listings", async () => {
    const res = await fetchZkIpExchangesAction("p-1");
    expect(res.success).toBe(true);
    expect(res.listings).toHaveLength(1);
  });
});
