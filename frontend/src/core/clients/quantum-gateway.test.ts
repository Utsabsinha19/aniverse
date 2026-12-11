import { describe, it, expect, vi } from "vitest";
import {
  signQuantumWebhookPayload,
  verifyQuantumWebhookSignature,
  routeEdgeApiRequest,
  generateQuantumLatticeKey,
} from "./quantum-gateway";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    insert: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "key-1",
        user_id: "user-1",
        key_alias: "discord-webhook-key",
        lattice_public_key: "pq_ml-kem-768_abc123",
        algorithm: "ML-KEM-768",
        rate_limit_rps: 100,
        is_active: true,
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

describe("AniGateway Pro Post-Quantum Client Engine", () => {
  it("signs and verifies post-quantum webhook payload correctly", () => {
    const payload = JSON.stringify({ event: "EPISODE_PUBLISHED", id: "ep-42" });
    const secret = "lattice_secret_key_ultra_secure";
    const signature = signQuantumWebhookPayload(payload, secret, "DILITHIUM-3");

    expect(signature).toContain("pq-sig-dilithium-3");

    const verification = verifyQuantumWebhookSignature(payload, signature, secret, "DILITHIUM-3");
    expect(verification.isValid).toBe(true);

    const tampered = verifyQuantumWebhookSignature(payload + "tamper", signature, secret, "DILITHIUM-3");
    expect(tampered.isValid).toBe(false);
  });

  it("routes high-throughput Edge API requests based on path semantics", () => {
    const gqlRoute = routeEdgeApiRequest("/api/v2/graphql");
    expect(gqlRoute.destination).toBe("GRAPHQL_EDGE");
    expect(gqlRoute.isQuantumProtected).toBe(true);

    const webhookRoute = routeEdgeApiRequest("/api/v2/webhooks");
    expect(webhookRoute.destination).toBe("WEBHOOK_DISPATCH");

    const restRoute = routeEdgeApiRequest("/api/v2/gateway");
    expect(restRoute.destination).toBe("REST_V2");
  });

  it("provisions new quantum lattice public key", async () => {
    const { data, error } = await generateQuantumLatticeKey({
      userId: "user-1",
      keyAlias: "discord-webhook-key",
      algorithm: "ML-KEM-768",
    });
    expect(error).toBeNull();
    expect(data?.algorithm).toBe("ML-KEM-768");
  });
});
