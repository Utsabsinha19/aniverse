import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  solveQuantumStateVector,
  syncQuantumNeuralMatrixState,
  getQuantumNeuralMatrixState,
} from "./quantum-matrix";

const mockUpsert = vi.fn();
const mockSelect = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "quantum_neural_matrices") {
        return {
          upsert: mockUpsert,
          select: mockSelect,
        };
      }
      return {};
    },
  }),
}));

describe("Quantum Neural Matrix Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("solves and normalizes 16-dimensional quantum state vector with high coherence", () => {
    const solved = solveQuantumStateVector("char-1", [0.8, 0.9, 0.5, 0.95], 0.9);
    expect(solved.stateVectorBase64).toBeDefined();
    expect(typeof solved.stateVectorBase64).toBe("string");
    expect(solved.stateVectorBase64.length).toBeGreaterThan(0);
    expect(solved.metrics.coherenceScore).toBeGreaterThanOrEqual(0.9);
    expect(solved.metrics.coherenceScore).toBeLessThanOrEqual(0.9999);
    expect(solved.metrics.entangledNodeCount).toBe(128);
  });

  it("syncs quantum neural matrix state with upsert", async () => {
    mockUpsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: "matrix-1",
            character_id: "char-1",
            user_id: "user-1",
            quantum_state_vector: "base64state",
            coherence_score: 0.9999,
            last_synchronized_at: new Date().toISOString(),
          },
          error: null,
        }),
      }),
    });

    const res = await syncQuantumNeuralMatrixState({
      characterId: "char-1",
      userId: "user-1",
      stateVectorBase64: "base64state",
      coherenceScore: 0.9999,
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("matrix-1");
    expect(res.data?.coherence_score).toBe(0.9999);
  });

  it("retrieves quantum neural matrix state for character and user", async () => {
    mockSelect.mockReturnValue({
      eq: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: {
              id: "matrix-1",
              character_id: "char-1",
              user_id: "user-1",
              coherence_score: 0.9999,
            },
            error: null,
          }),
        }),
      }),
    });

    const res = await getQuantumNeuralMatrixState("char-1", "user-1");
    expect(res.error).toBeNull();
    expect(res.data?.character_id).toBe("char-1");
  });
});
