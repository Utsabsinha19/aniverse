import { NextRequest, NextResponse } from "next/server";
import {
  solveQuantumStateVector,
  syncQuantumNeuralMatrixState,
} from "@/core/clients/quantum-matrix";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { characterId, userId, emotionalVector, memoryWeight } = body;

    if (!characterId || !userId) {
      return NextResponse.json(
        { error: "characterId and userId are required" },
        { status: 400 }
      );
    }

    const { stateVectorBase64, metrics } = solveQuantumStateVector(
      characterId,
      emotionalVector || [0.8, 0.9, 0.7, 0.95],
      memoryWeight || 0.9
    );

    const { data, error } = await syncQuantumNeuralMatrixState({
      characterId,
      userId,
      stateVectorBase64,
      coherenceScore: metrics.coherenceScore,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      matrixState: data,
      metrics,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to sync quantum state" },
      { status: 500 }
    );
  }
}
