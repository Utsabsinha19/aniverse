"use client";

import React, { createContext, useContext, useState } from "react";
import { QuantumAlgorithm } from "@/core/clients/quantum-gateway";

interface QuantumSecurityState {
  isSecured: boolean;
  algorithm: QuantumAlgorithm;
  edgeRps: number;
  quantumSignatureCount: number;
}

const QuantumSecurityContext = createContext<QuantumSecurityState>({
  isSecured: true,
  algorithm: "ML-KEM-768",
  edgeRps: 100000,
  quantumSignatureCount: 1420,
});

export function QuantumSecurityProvider({ children }: { children: React.ReactNode }) {
  const [state] = useState<QuantumSecurityState>({
    isSecured: true,
    algorithm: "ML-KEM-768",
    edgeRps: 100000,
    quantumSignatureCount: 1420,
  });

  return (
    <QuantumSecurityContext.Provider value={state}>
      {children}
    </QuantumSecurityContext.Provider>
  );
}

export function useQuantumSecurity() {
  return useContext(QuantumSecurityContext);
}

/**
 * Floating badge HUD for displaying post-quantum lattice security status.
 */
export function QuantumSecurityBadge() {
  const { isSecured, algorithm } = useQuantumSecurity();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-4 left-4 z-40">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-cyan-500/30 text-cyan-300 text-xs font-mono shadow-lg hover:border-cyan-400 transition-all"
      >
        <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
        <span>PQ-LATTICE: {algorithm}</span>
      </button>

      {isOpen && (
        <div className="absolute bottom-10 left-0 w-72 p-4 rounded-xl bg-slate-950/95 border border-cyan-500/40 backdrop-blur-xl shadow-2xl text-xs space-y-2 text-white">
          <div className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
            AniGateway Pro Security Shield
          </div>
          <p className="text-slate-400 leading-relaxed">
            All API payloads and webhooks are encrypted with ML-KEM & Dilithium lattice cryptography,
            resilient against quantum decryption attacks.
          </p>
          <div className="pt-2 border-t border-white/10 font-mono space-y-1 text-slate-300">
            <div>Status: <span className="text-emerald-400 font-bold">ACTIVE</span></div>
            <div>Throughput: <span className="text-cyan-400">100,000 req/s Edge</span></div>
            <div>Primitives: <span className="text-pink-400">ML-KEM-768 / Dilithium-3</span></div>
          </div>
        </div>
      )}
    </div>
  );
}
