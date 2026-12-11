import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getProjectZkVault,
  createZkIpVault,
  executeRoyaltyPayout,
  calculateFractionalSharesDistribution,
  verifyZkMerkleProof,
} from "./zk-vaults";

const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockUpdate = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "zk_ip_vaults") {
        return {
          select: mockSelect,
          insert: mockInsert,
          update: mockUpdate,
        };
      }
      if (table === "ip_royalty_payouts") {
        return {
          insert: mockInsert,
        };
      }
      return {};
    },
  }),
}));

describe("ZK IP Vaults Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calculates 4-way fractional shares distribution", () => {
    const shares = calculateFractionalSharesDistribution(10000);
    expect(shares).toHaveLength(4);

    const author = shares.find((s) => s.role === "ORIGINAL_AUTHOR");
    expect(author?.sharePercentage).toBe(50);
    expect(author?.payoutUsd).toBe(5000);

    const voice = shares.find((s) => s.role === "VOICE_ACTOR");
    expect(voice?.sharePercentage).toBe(20);
    expect(voice?.payoutUsd).toBe(2000);
  });

  it("verifies ZK Merkle proof hash syntax", () => {
    expect(verifyZkMerkleProof("zk_snark_payout_1726000_abc")).toBe(true);
    expect(verifyZkMerkleProof("plain_unverified_hash")).toBe(false);
  });

  it("creates a new ZK IP Vault with deterministic root", async () => {
    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: "vault-1",
            project_id: "proj-1",
            vault_address: "0xzk_proj_1_test",
            total_royalty_balance: 1000.0,
            zk_merkle_root: "0xroot_abc",
          },
          error: null,
        }),
      }),
    });

    const res = await createZkIpVault("proj-1", 1000.0);
    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("vault-1");
    expect(res.data?.total_royalty_balance).toBe(1000.0);
  });

  it("executes royalty payout with proof hash", async () => {
    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: "payout-1",
            vault_id: "vault-1",
            recipient_id: "user-author",
            amount_paid: 500.0,
            zk_proof_hash: "zk_snark_payout_test",
          },
          error: null,
        }),
      }),
    });

    mockUpdate.mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    });

    const res = await executeRoyaltyPayout({
      vaultId: "vault-1",
      recipientId: "user-author",
      amount: 500.0,
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("payout-1");
    expect(res.data?.amount_paid).toBe(500.0);
  });
});
