"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  solveQuantumStateVector,
  syncQuantumNeuralMatrixState,
  getQuantumNeuralMatrixState,
  QuantumNeuralMatrixState,
  QuantumSolveMetrics,
} from "@/core/clients/quantum-matrix";

export async function syncQuantumCharacterStateAction(
  characterId: string,
  emotionalVector: number[] = [0.85, 0.92, 0.45, 0.78],
  memoryWeight: number = 0.90
): Promise<{
  success: boolean;
  matrixState?: QuantumNeuralMatrixState;
  metrics?: QuantumSolveMetrics;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error("Unauthorized");

    const { stateVectorBase64, metrics } = solveQuantumStateVector(
      characterId,
      emotionalVector,
      memoryWeight
    );

    const { data, error } = await syncQuantumNeuralMatrixState({
      characterId,
      userId: user.id,
      stateVectorBase64,
      coherenceScore: metrics.coherenceScore,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    try {
      revalidateTag(`quantum-matrix-${characterId}`);
    } catch {
      // Graceful tag cache fallback
    }

    return {
      success: true,
      matrixState: data || undefined,
      metrics,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to sync quantum state" };
  }
}

export async function fetchQuantumMatrixStateAction(
  characterId: string
): Promise<{
  success: boolean;
  matrixState?: QuantumNeuralMatrixState | null;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const { data, error } = await getQuantumNeuralMatrixState(characterId, user.id);
    if (error) return { success: false, error: error.message };

    return { success: true, matrixState: data };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch quantum matrix state" };
  }
}
