import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getTreasuryLedger,
  createRepublicProposal,
  fetchRepublicProposals,
  disburseGrantFunding,
  calculateComputeGrantEquivalents,
} from "./republic-treasury";

const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockUpdate = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "sovereign_treasury_ledgers") {
        return {
          select: mockSelect,
        };
      }
      if (table === "creator_republic_proposals") {
        return {
          insert: mockInsert,
          select: mockSelect,
          update: mockUpdate,
        };
      }
      return {};
    },
  }),
}));

describe("Republic Treasury Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calculates compute grant equivalents in H100 hours and vLLM tokens", () => {
    const breakdown = calculateComputeGrantEquivalents(6400);
    expect(breakdown.usdValue).toBe(6400);
    expect(breakdown.h100GpuHours).toBe(2000); // 6400 / 3.20
    expect(breakdown.vllmTokenEquivalentsM).toBe(16000);
    expect(breakdown.sdxlGenerationPanels).toBe(960000);
  });

  it("retrieves the sovereign treasury ledger", async () => {
    mockSelect.mockReturnValue({
      order: vi.fn().mockReturnValue({
        limit: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: {
              id: "ledger-1",
              treasury_name: "AniRepublic Sovereign Genesis Fund",
              balance_usd: 2500000.0,
              allocated_grants_usd: 450000.0,
            },
            error: null,
          }),
        }),
      }),
    });

    const res = await getTreasuryLedger();
    expect(res.error).toBeNull();
    expect(res.data?.balance_usd).toBe(2500000.0);
  });

  it("creates a creator republic compute grant proposal", async () => {
    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: "prop-1",
            proposer_id: "user-1",
            title: "12-Episode Cyberpunk Anime Render",
            grant_request_usd: 8000.0,
            status: "PENDING",
          },
          error: null,
        }),
      }),
    });

    const res = await createRepublicProposal({
      proposerId: "user-1",
      title: "12-Episode Cyberpunk Anime Render",
      grantRequestUsd: 8000.0,
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("prop-1");
    expect(res.data?.status).toBe("PENDING");
  });

  it("disburses approved grant funding", async () => {
    mockUpdate.mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    });

    const res = await disburseGrantFunding("prop-1", 8000.0);
    expect(res.error).toBeNull();
    expect(res.success).toBe(true);
  });
});
