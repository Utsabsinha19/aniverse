import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  submitRepublicProposalAction,
  disburseGrantAction,
  fetchTreasuryOverviewAction,
} from "./republic-treasury";

const mockGetUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

vi.mock("@/core/clients/republic-treasury", () => ({
  createRepublicProposal: vi.fn().mockImplementation(async ({ proposerId, title, grantRequestUsd }) => ({
    data: {
      id: "prop-001",
      proposer_id: proposerId,
      title,
      grant_request_usd: grantRequestUsd,
      status: "PENDING",
    },
    error: null,
  })),
  disburseGrantFunding: vi.fn().mockResolvedValue({
    success: true,
    error: null,
  }),
  getTreasuryLedger: vi.fn().mockResolvedValue({
    data: {
      id: "ledger-001",
      treasury_name: "AniRepublic Sovereign Genesis Fund",
      balance_usd: 2500000.0,
      allocated_grants_usd: 450000.0,
    },
    error: null,
  }),
  fetchRepublicProposals: vi.fn().mockResolvedValue({
    data: [
      {
        id: "prop-001",
        proposer_id: "user-1",
        title: "Test Proposal",
        grant_request_usd: 5000.0,
        status: "PENDING",
      },
    ],
    error: null,
  }),
  calculateComputeGrantEquivalents: vi.fn().mockImplementation((grantUsd: number) => ({
    usdValue: grantUsd,
    h100GpuHours: 1000,
    vllmTokenEquivalentsM: 5000,
    sdxlGenerationPanels: 300000,
  })),
}));

describe("Republic Treasury Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("submitRepublicProposalAction", () => {
    it("successfully creates proposal and compute breakdown for authenticated user", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-alpha" } },
      });

      const fd = new FormData();
      fd.append("title", "60 FPS Video Interpolation Pipeline");
      fd.append("grantRequestUsd", "5000");

      const res = await submitRepublicProposalAction(fd);
      expect(res.success).toBe(true);
      expect(res.proposal?.title).toBe("60 FPS Video Interpolation Pipeline");
      expect(res.computeEquivalents?.h100GpuHours).toBe(1000);
    });

    it("fails when unauthenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
      });

      const fd = new FormData();
      fd.append("title", "Test");
      fd.append("grantRequestUsd", "1000");

      const res = await submitRepublicProposalAction(fd);
      expect(res.success).toBe(false);
      expect(res.error).toBe("Unauthorized");
    });
  });

  describe("disburseGrantAction", () => {
    it("disburses funding for valid proposal ID", async () => {
      const res = await disburseGrantAction("prop-001", 5000);
      expect(res.success).toBe(true);
    });

    it("fails if proposal ID is missing", async () => {
      const res = await disburseGrantAction("", 5000);
      expect(res.success).toBe(false);
      expect(res.error).toBe("Proposal ID is required");
    });
  });

  describe("fetchTreasuryOverviewAction", () => {
    it("returns ledger and proposals", async () => {
      const res = await fetchTreasuryOverviewAction();
      expect(res.success).toBe(true);
      expect(res.ledger?.balance_usd).toBe(2500000.0);
      expect(res.proposals).toHaveLength(1);
    });
  });
});
