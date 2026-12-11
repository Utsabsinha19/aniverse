import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/core/clients/multi-cosmos-vault", () => ({
  createMultiCosmosIdentityVault: vi.fn().mockImplementation(async (params) => ({
    data: {
      id: "vault-test-88",
      user_id: params.userId,
      zk_brainwave_hash: "zk_lattice_12345_hash",
      privacy_tier: params.privacyTier || "QUANTUM_ENCRYPTED",
    },
    error: null,
  })),
  getMultiCosmosVault: vi.fn().mockImplementation(async (userId) => ({
    data: {
      id: "vault-test-88",
      user_id: userId,
      zk_brainwave_hash: "zk_lattice_12345_hash",
      privacy_tier: "QUANTUM_ENCRYPTED",
    },
    error: null,
  })),
  verifyAntiProbingShield: vi.fn().mockReturnValue({
    shieldActive: true,
    latticeEncryptionTier: "Kyber-1024 / Dilithium Post-Quantum Hybrid",
    preventedProbingAttempts: 142,
    integrityScore: 0.9999,
  }),
}));

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "user-alpha-99" } },
      }),
    },
  }),
}));

const { POST, GET } = await import("./route");

describe("API /api/identity/zk-shield", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("POST creates/anchors a quantum vault and verifies anti-probing shield", async () => {
    const req = new NextRequest("http://localhost/api/identity/zk-shield", {
      method: "POST",
      body: JSON.stringify({
        userId: "user-alpha-99",
        privacyTier: "QUANTUM_ENCRYPTED",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.vault.id).toBe("vault-test-88");
    expect(json.shieldStatus.shieldActive).toBe(true);
  });

  it("GET returns vault status, shield integrity, and lattice specifications", async () => {
    const req = new NextRequest("http://localhost/api/identity/zk-shield?userId=user-alpha-99");
    const res = await GET(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.shieldStatus.integrityScore).toBe(0.9999);
    expect(json.latticeSpecs.securityBits).toBe(256);
  });
});
