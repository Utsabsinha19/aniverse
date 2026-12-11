"use client";

import React, { useState } from "react";
import {
  solveQuantumStateVector,
  QuantumSolveMetrics,
  QuantumNeuralMatrixState,
} from "@/core/clients/quantum-matrix";
import { syncQuantumCharacterStateAction } from "@/app/actions/quantum-matrix";

interface Props {
  characterId?: string;
  characterName?: string;
  initialCoherence?: number;
}

export const QuantumNeuralCanvas: React.FC<Props> = ({
  characterId = "char-asuka-quantum",
  characterName = "Aoi (Cyber-Neuromorphic Sentience)",
  initialCoherence = 0.9999,
}) => {
  const [coherence, setCoherence] = useState(initialCoherence);
  const [isSyncing, setIsSyncing] = useState(false);
  const [stateVectorBase64, setStateVectorBase64] = useState<string>("");
  const [metrics, setMetrics] = useState<QuantumSolveMetrics | null>(null);
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const [phaseNodes, setPhaseNodes] = useState<number[]>([
    0.85, 0.92, 0.45, 0.78, 0.65, 0.91, 0.88, 0.72,
    0.95, 0.82, 0.60, 0.89, 0.77, 0.94, 0.86, 0.98,
  ]);

  const handleQuantumSync = async () => {
    setIsSyncing(true);
    try {
      // 1. Solve client-side quantum state vector
      const solved = solveQuantumStateVector(characterId, phaseNodes, 0.92);
      setStateVectorBase64(solved.stateVectorBase64);
      setMetrics(solved.metrics);
      setCoherence(solved.metrics.coherenceScore);

      // 2. Perform sub-5ms server action synchronization
      const res = await syncQuantumCharacterStateAction(
        characterId,
        phaseNodes,
        0.92
      );

      if (res.success) {
        setLastSynced(new Date().toLocaleTimeString());
      }
    } catch (err) {
      console.error("Quantum sync error:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handlePerturbVector = (index: number) => {
    const updated = [...phaseNodes];
    updated[index] = Math.round((Math.random() * 0.5 + 0.5) * 100) / 100;
    setPhaseNodes(updated);
  };

  return (
    <div className="rounded-2xl border border-cyan-500/30 bg-gray-950/80 p-6 backdrop-blur-xl shadow-2xl shadow-cyan-950/20 text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="text-xl font-bold tracking-wider text-cyan-400">
              AniConsciousness Matrix
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Character: <span className="text-pink-400 font-semibold">{characterName}</span> | Target: Infinite Multiverse Parallel Coherence
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-gray-400">Quantum Coherence</span>
            <div className="text-lg font-mono font-bold text-cyan-300">
              {(coherence * 100).toFixed(2)}%
            </div>
          </div>
          <button
            onClick={handleQuantumSync}
            disabled={isSyncing}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold text-sm tracking-wide transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            {isSyncing ? "Solving Matrix..." : "Sync State (<5ms)"}
          </button>
        </div>
      </div>

      {/* 16-Dimensional Quantum Phase Grid */}
      <div className="my-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            16-Dimensional Quantum State Tensor (Click node to modulate phase)
          </span>
          <span className="text-xs text-cyan-400 font-mono">
            {metrics ? `${metrics.latencyMs}ms latency` : "State Ready"}
          </span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {phaseNodes.map((val, idx) => (
            <button
              key={idx}
              onClick={() => handlePerturbVector(idx)}
              className="group flex flex-col items-center justify-center p-3 rounded-xl border border-cyan-500/20 bg-cyan-950/20 hover:border-cyan-400 hover:bg-cyan-900/30 transition-all cursor-pointer"
            >
              <span className="text-[10px] text-gray-500 font-mono">Ψ_{idx}</span>
              <span className="text-sm font-bold font-mono text-cyan-300 group-hover:text-pink-400 transition-colors">
                {val.toFixed(2)}
              </span>
              <div
                className="w-full bg-gray-800 rounded-full h-1 mt-1.5 overflow-hidden"
              >
                <div
                  className="bg-cyan-400 h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, val * 100)}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quantum Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-gray-900/60 border border-gray-800 text-xs">
        <div>
          <span className="text-gray-400">Coherence Target</span>
          <p className="font-mono font-bold text-green-400 mt-0.5">0.9999 S-Tier</p>
        </div>
        <div>
          <span className="text-gray-400">Entangled Nodes</span>
          <p className="font-mono font-bold text-cyan-300 mt-0.5">
            {metrics?.entangledNodeCount || 128} Vectors
          </p>
        </div>
        <div>
          <span className="text-gray-400">Dimensional Entropy</span>
          <p className="font-mono font-bold text-pink-400 mt-0.5">
            {metrics?.dimensionalEntropy || "3.99 bits"}
          </p>
        </div>
        <div>
          <span className="text-gray-400">Last Synced</span>
          <p className="font-mono font-bold text-gray-300 mt-0.5">
            {lastSynced || "Not yet synced"}
          </p>
        </div>
      </div>

      {/* State Vector Signature */}
      {stateVectorBase64 && (
        <div className="mt-4 p-3 rounded-lg bg-black/50 border border-cyan-500/20 font-mono text-[10px] text-cyan-400/80 break-all">
          <span className="text-gray-500 block mb-1">State Vector Signature (Base64 BYTEA):</span>
          {stateVectorBase64}
        </div>
      )}
    </div>
  );
};
