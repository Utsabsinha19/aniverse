import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  executeVaultPayoutAction,
  fetchVaultDetailsAction,
} from "./zk-vaults";

const mockGetUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

vi.mock("@/core/clients/zk-vaults", () => ({
  calculateFractionalSharesDistribution: vi.fn().mockImplementation((amount: number) => [
    { role: "ORIGINAL_AUTHOR", sharePercentage: 50, payoutUsd: amount * 0.5 },
    { role: "VOICE_ACTOR", sharePercentage: 20, payoutUsd: amount * 0.2 },
    { role: "TRANSLATOR", sharePercentage: 15, payoutUsd: amount * 0.15 },
    { role: "GPU_NODE_OPERATOR", sharePercentage: 15, payoutUsd: amount * 0.15 },
  ]),
  executeRoyaltyPayout: vi.fn().mockImplementation(async ({ vaultId, recipientId, amount }) => {
    if (vaultId === "error-vault") {
      return { data: null, error: new Error("Vault locked") };
    }
    return {
      data: {
        id: "payout-001",
        vault_id: vaultId,
        recipient_id: recipientId,
        amount_paid: amount,
        zk_proof_hash: "zk_snark_payout_hash_123",
      },
      error: null,
    };
  }),
  getProjectZkVault: vi.fn().mockImplementation(async (projectId: string) => {
    if (projectId === "error-proj") {
      return { data: null, error: new Error("DB error") };
    }
    return {
      data: {
        id: "vault-1",
        project_id: projectId,
        vault_address: "0xzk_vault_123",
        total_royalty_balance: 10000.0,
        zk_merkle_root: "0xroot_123",
      },
      error: null,
    };
  }),
}));

describe("ZK IP Vaults Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("executeVaultPayoutAction", () => {
    it("successfully triggers cryptographic payout and calculates shares", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-creator" } },
      });

      const fd = new FormData();
      fd.append("vaultId", "vlt-1");
      fd.append("recipientId", "user-creator");
      fd.append("amount", "2000");

      const res = await executeVaultPayoutAction(fd);
      expect(res.success).toBe(true);
      expect(res.payout?.amount_paid).toBe(2000);
      expect(res.distribution).toHaveLength(4);
      expect(res.distribution?.[0].payoutUsd).toBe(1000);
    });

    it("fails when unauthenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
      });

      const fd = new FormData();
      fd.append("vaultId", "vlt-1");

      const res = await executeVaultPayoutAction(fd);
      expect(res.success).toBe(false);
      expect(res.error).toBe("Unauthorized");
    });
  });

  describe("fetchVaultDetailsAction", () => {
    it("returns vault info and distribution", async () => {
      const res = await fetchVaultDetailsAction("proj-1");
      expect(res.success).toBe(true);
      expect(res.vault?.total_royalty_balance).toBe(10000.0);
      expect(res.distribution).toHaveLength(4);
    });

    it("fails if project ID is omitted", async () => {
      const res = await fetchVaultDetailsAction("");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Project ID is required");
    });
  });
});
