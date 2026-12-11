import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  syncQuantumCharacterStateAction,
  fetchQuantumMatrixStateAction,
} from "./quantum-matrix";

const mockGetUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

vi.mock("@/core/clients/quantum-matrix", () => ({
  solveQuantumStateVector: vi.fn().mockImplementation(() => ({
    stateVectorBase64: "dGVzdC1zdGF0ZQ==",
    metrics: {
      coherenceScore: 0.9999,
      dimensionalEntropy: 3.99,
      latencyMs: 3,
      entangledNodeCount: 128,
    },
  })),
  syncQuantumNeuralMatrixState: vi.fn().mockImplementation(async ({ characterId, userId, coherenceScore }) => {
    if (characterId === "error-char") {
      return { data: null, error: new Error("Quantum sync failure") };
    }
    return {
      data: {
        id: "matrix-001",
        character_id: characterId,
        user_id: userId,
        quantum_state_vector: "dGVzdC1zdGF0ZQ==",
        coherence_score: coherenceScore || 0.9999,
        last_synchronized_at: new Date().toISOString(),
      },
      error: null,
    };
  }),
  getQuantumNeuralMatrixState: vi.fn().mockImplementation(async (characterId: string) => {
    if (characterId === "error-char") {
      return { data: null, error: new Error("Not found") };
    }
    return {
      data: {
        id: "matrix-001",
        character_id: characterId,
        user_id: "user-1",
        quantum_state_vector: "dGVzdC1zdGF0ZQ==",
        coherence_score: 0.9999,
        last_synchronized_at: new Date().toISOString(),
      },
      error: null,
    };
  }),
}));

describe("Quantum Matrix Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("syncQuantumCharacterStateAction", () => {
    it("successfully calculates vector and syncs state for authenticated user", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-alpha" } },
      });

      const res = await syncQuantumCharacterStateAction("char-aoi", [0.9, 0.85, 0.7, 0.95]);
      expect(res.success).toBe(true);
      expect(res.matrixState?.character_id).toBe("char-aoi");
      expect(res.metrics?.coherenceScore).toBe(0.9999);
      expect(res.metrics?.latencyMs).toBeLessThanOrEqual(5);
    });

    it("fails when user is unauthenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
      });

      const res = await syncQuantumCharacterStateAction("char-aoi");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Unauthorized");
    });
  });

  describe("fetchQuantumMatrixStateAction", () => {
    it("fetches state for authenticated user", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-alpha" } },
      });

      const res = await fetchQuantumMatrixStateAction("char-aoi");
      expect(res.success).toBe(true);
      expect(res.matrixState?.character_id).toBe("char-aoi");
    });

    it("returns error if unauthenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
      });

      const res = await fetchQuantumMatrixStateAction("char-aoi");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Unauthorized");
    });
  });
});
