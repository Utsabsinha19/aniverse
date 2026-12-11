"use client";

import React, { useState, useEffect } from "react";
import {
  EegBandPower,
  computeCognitiveSceneAdaptation,
  CognitiveAdaptationResult,
} from "@/core/clients/bci-direct";

interface BciCognitiveMonitorProps {
  userId?: string;
  initialValence?: number;
  initialLoad?: number;
  initialFocus?: number;
}

export function BciCognitiveMonitor({
  userId = "user-bci-test",
  initialValence = 0.45,
  initialLoad = 0.35,
  initialFocus = 0.78,
}: BciCognitiveMonitorProps) {
  const [valence, setValence] = useState<number>(initialValence);
  const [cognitiveLoad, setCognitiveLoad] = useState<number>(initialLoad);
  const [focus, setFocus] = useState<number>(initialFocus);
  const [bandPowers, setBandPowers] = useState<EegBandPower>({
    delta: 0.12,
    theta: 0.18,
    alpha: 0.42,
    beta: 0.22,
    gamma: 0.06,
  });
  const [isConnected, setIsConnected] = useState<boolean>(true);

  // Dynamic live fluctuations to simulate active EEG headband
  useEffect(() => {
    if (!isConnected) return;
    const interval = setInterval(() => {
      setValence((v) => Math.max(-1, Math.min(1, v + (Math.random() * 0.08 - 0.04))));
      setCognitiveLoad((l) => Math.max(0, Math.min(1, l + (Math.random() * 0.06 - 0.03))));
      setFocus((f) => Math.max(0, Math.min(1, f + (Math.random() * 0.06 - 0.03))));
      setBandPowers({
        delta: Math.max(0.05, 0.12 + Math.random() * 0.04),
        theta: Math.max(0.05, 0.18 + Math.random() * 0.04),
        alpha: Math.max(0.1, 0.42 + Math.random() * 0.06),
        beta: Math.max(0.05, 0.22 + Math.random() * 0.05),
        gamma: Math.max(0.02, 0.06 + Math.random() * 0.02),
      });
    }, 1200);

    return () => clearInterval(interval);
  }, [isConnected]);

  const adaptation: CognitiveAdaptationResult = computeCognitiveSceneAdaptation(
    valence,
    cognitiveLoad,
    focus
  );

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-xl p-6 shadow-2xl text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                isConnected ? "bg-emerald-400 animate-pulse" : "bg-red-500"
              }`}
            />
            <h3 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
              AniMind BCI Direct — Cognitive Emotion Loop
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Zero-Latency WebBluetooth / WebHID Neural Telemetry
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 text-[11px] font-mono rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
            🛡️ 100% WASM Privacy Shield
          </span>
          <button
            onClick={() => setIsConnected(!isConnected)}
            className="text-xs px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
          >
            {isConnected ? "Disconnect" : "Connect Headband"}
          </button>
        </div>
      </div>

      {/* Main Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Valence */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Emotional Valence</span>
            <span className="font-mono text-pink-400 font-bold">
              {valence > 0 ? `+${valence.toFixed(2)}` : valence.toFixed(2)}
            </span>
          </div>
          <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden flex">
            <div
              className={`h-full transition-all duration-500 ${
                valence >= 0 ? "bg-gradient-to-r from-pink-500 to-rose-400" : "bg-indigo-600"
              }`}
              style={{ width: `${Math.round(((valence + 1) / 2) * 100)}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 flex justify-between">
            <span>Tension / Drama</span>
            <span>Euphoria / Joy</span>
          </div>
        </div>

        {/* Cognitive Load */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Cognitive Workload</span>
            <span className="font-mono text-purple-400 font-bold">
              {(cognitiveLoad * 100).toFixed(0)}%
            </span>
          </div>
          <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
              style={{ width: `${Math.round(cognitiveLoad * 100)}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 flex justify-between">
            <span>Relaxed</span>
            <span>Complex Narrative</span>
          </div>
        </div>

        {/* Focus */}
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Focus Attention Index</span>
            <span className="font-mono text-cyan-400 font-bold">
              {(focus * 100).toFixed(0)}%
            </span>
          </div>
          <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-500"
              style={{ width: `${Math.round(focus * 100)}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 flex justify-between">
            <span>Passive</span>
            <span>Immersed</span>
          </div>
        </div>
      </div>

      {/* Spectral Band Power Bars */}
      <div className="p-4 rounded-xl bg-white/5 border border-white/10 mb-6 space-y-3">
        <div className="text-xs font-semibold text-slate-300">
          EEG Spectral Frequency Distribution (μV² / Hz)
        </div>
        <div className="grid grid-cols-5 gap-3 text-center">
          {([
            { label: "Delta (δ)", val: bandPowers.delta, color: "bg-blue-500" },
            { label: "Theta (θ)", val: bandPowers.theta, color: "bg-teal-500" },
            { label: "Alpha (α)", val: bandPowers.alpha, color: "bg-emerald-500" },
            { label: "Beta (β)", val: bandPowers.beta, color: "bg-yellow-500" },
            { label: "Gamma (γ)", val: bandPowers.gamma, color: "bg-pink-500" },
          ] as const).map((band) => (
            <div key={band.label} className="space-y-1.5">
              <div className="h-16 bg-black/40 rounded-lg overflow-hidden flex flex-col justify-end p-1">
                <div
                  className={`w-full rounded transition-all duration-500 ${band.color}`}
                  style={{ height: `${Math.min(100, Math.round(band.val * 150))}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-400">{band.label}</div>
              <div className="text-xs font-mono font-semibold">{(band.val * 100).toFixed(0)}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* Dynamic Adaptation Output Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-purple-950/40 via-slate-900/60 to-cyan-950/40 border border-purple-500/20 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div>
          <span className="text-slate-400">Pacing State: </span>
          <span className="font-bold text-cyan-300">{adaptation.suggestedPacingState}</span>
        </div>
        <div>
          <span className="text-slate-400">OST Tempo: </span>
          <span className="font-bold text-pink-300">{adaptation.ostTempoMultiplier}x</span>
        </div>
        <div>
          <span className="text-slate-400">Visual Warmth: </span>
          <span className="font-bold text-amber-300">{adaptation.visualWarmthKelvin}K</span>
        </div>
        <div>
          <span className="text-slate-400">Subtitle Offset: </span>
          <span className="font-bold text-emerald-300">+{adaptation.subtitleFontSizeDelta}px</span>
        </div>
      </div>
    </div>
  );
}
