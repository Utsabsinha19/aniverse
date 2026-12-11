import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createMultiCosmosVaultAction,
  fetchMultiCosmosVaultAction,
} from "./multi-cosmos-vault";

const mockGetUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

vi.mock("@/core/clients/multi-cosmos-vault", () => ({
  createMultiCosmosIdentityVault: vi.fn().mockImplementation(async (params) => {
    if (params.userId === "fail-user") {
      return { data: null, error: new Error("DB failure") };
    }
    return {
      data: {
        id: "vault-456",
        user_id: params.userId,
        zk_brainwave_hash: "zk_lattice_123_test",
        privacy_tier: params.privacyTier || "QUANTUM_ENCRYPTED",
      },
      error: null,
    };
  }),
  getMultiCosmosVault: vi.fn().mockImplementation(async (userId: string) => {
    return {
      data: {
        id: "vault-456",
        user_id: userId,
        zk_brainwave_hash: "zk_lattice_123_test",
        privacy_tier: "QUANTUM_ENCRYPTED",
      },
      error: null,
    };
  }),
  verifyAntiProbingShield: vi.fn().mockReturnValue({
    shieldActive: true,
    latticeEncryptionTier: "Kyber-1024 / Dilithium Post-Quantum Hybrid",
    preventedProbingAttempts: 142,
    integrityScore: 0.9999,
  }),
}));

describe("Multi-Cosmos Vault Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates multi-cosmos vault for authenticated user", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-alpha" } },
    });

    const fd = new FormData();
    fd.append("privacyTier", "QUANTUM_ENCRYPTED");

    const res = await createMultiCosmosVaultAction(fd);
    expect(res.success).toBe(true);
    expect(res.vault?.id).toBe("vault-456");
    expect(res.shieldStatus?.shieldActive).toBe(true);
  });

  it("rejects unauthenticated user", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
    });

    const fd = new FormData();
    fd.append("privacyTier", "QUANTUM_ENCRYPTED");

    const res = await createMultiCosmosVaultAction(fd);
    expect(res.success).toBe(false);
    expect(res.error).toBe("Unauthorized");
  });

  it("fetches multi-cosmos vault for authenticated caller", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-alpha" } },
    });

    const res = await fetchMultiCosmosVaultAction();
    expect(res.success).toBe(true);
    expect(res.vault?.id).toBe("vault-456");
    expect(res.shieldStatus?.shieldActive).toBe(true);
  });
});
