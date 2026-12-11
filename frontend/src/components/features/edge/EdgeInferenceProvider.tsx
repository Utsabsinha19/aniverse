"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getLatestEdgeModelWeights,
  submitFederatedGradients,
  runLocalTasteInference,
  type EdgeModelWeight,
} from "@/core/clients/edge-mesh";

interface EdgeInferenceContextType {
  isReady: boolean;
  weights: EdgeModelWeight | null;
  inferenceMode: "WEBGPU" | "WASM" | "CPU_FALLBACK";
  runInference: (
    userVector: number[],
    candidates: { id: string | number; title: string; embedding: number[] }[]
  ) => { id: string | number; title: string; similarity: number }[];
  syncGradients: (tasteDelta: number[]) => Promise<boolean>;
}

const EdgeInferenceContext = createContext<EdgeInferenceContextType>({
  isReady: false,
  weights: null,
  inferenceMode: "WEBGPU",
  runInference: () => [],
  syncGradients: async () => false,
});

export function EdgeInferenceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isReady, setIsReady] = useState(false);
  const [weights, setWeights] = useState<EdgeModelWeight | null>(null);
  const [inferenceMode, setInferenceMode] =
    useState<"WEBGPU" | "WASM" | "CPU_FALLBACK">("WEBGPU");

  useEffect(() => {
    async function initEdgeEngine() {
      try {
        const loaded = await getLatestEdgeModelWeights();
        setWeights(loaded);

        // Check WebGPU support in navigator
        if (typeof navigator !== "undefined" && (navigator as any).gpu) {
          setInferenceMode("WEBGPU");
        } else {
          setInferenceMode("WASM");
        }

        setIsReady(true);
      } catch {
        setInferenceMode("CPU_FALLBACK");
        setIsReady(true);
      }
    }

    initEdgeEngine();
  }, []);

  async function syncGradients(tasteDelta: number[]) {
    if (!weights) return false;
    const res = await submitFederatedGradients({
      modelVersion: weights.model_version,
      gradientNorm: 1.45,
      tasteCentroidDelta: tasteDelta,
      sampleCount: 5,
    });
    return res.success;
  }

  return (
    <EdgeInferenceContext.Provider
      value={{
        isReady,
        weights,
        inferenceMode,
        runInference: runLocalTasteInference,
        syncGradients,
      }}
    >
      {children}
    </EdgeInferenceContext.Provider>
  );
}

export function useEdgeInference() {
  return useContext(EdgeInferenceContext);
}
