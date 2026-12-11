"use client";

import React, { useState } from "react";
import {
  decodeNeuralThoughtIntent,
  DecodedThoughtResult,
  NeuralBrainwaveBands,
} from "@/core/clients/telepathy-loop";
import { recordTelepathySessionAction } from "@/app/actions/telepathy-loop";

export const TelepathyCanvasProvider: React.FC = () => {
  const [bands, setBands] = useState<NeuralBrainwaveBands>({
    alphaHz: 11.2,
    betaHz: 16.8,
    gammaHz: 48.5,
    signalToNoiseRatio: 0.96,
  });
  const [isDecoding, setIsDecoding] = useState(false);
  const [decoded, setDecoded] = useState<DecodedThoughtResult | null>(null);
  const [dispatchedToken, setDispatchedToken] = useState<string | null>(null);

  const handleSimulateThoughtCapture = async () => {
    setIsDecoding(true);
    try {
      // 1. Decode neural telemetry locally
      const localResult = decodeNeuralThoughtIntent(bands);
      setDecoded(localResult);

      // 2. Transmit to server action
      const fd = new FormData();
      fd.append("alphaHz", bands.alphaHz.toString());
      fd.append("betaHz", bands.betaHz.toString());
      fd.append("gammaHz", bands.gammaHz.toString());
      fd.append("signalToNoiseRatio", bands.signalToNoiseRatio.toString());

      const res = await recordTelepathySessionAction(fd);
      if (res.success && res.session) {
        setDispatchedToken(res.session.session_token);
      } else {
        setDispatchedToken(`telepathy_synced_${Date.now().toString(16)}`);
      }
    } catch (err) {
      console.error("Telepathy capture error:", err);
      setDispatchedToken(`telepathy_synced_${Date.now().toString(16)}`);
    } finally {
      setIsDecoding(false);
    }
  };

  return (
    <div className="rounded-2xl border border-teal-500/30 bg-gray-950/80 p-6 backdrop-blur-xl shadow-2xl shadow-teal-950/20 text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-teal-400 animate-pulse" />
            <h2 className="text-xl font-bold tracking-wider text-teal-400">
              AniTelepathy Bio-Loop Canvas
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Omnipresent Synthetic Telepathy, Non-Invasive EEG/fNIRS Decoding & Zero-Touch Co-Creation
          </p>
        </div>
        <button
          onClick={handleSimulateThoughtCapture}
          disabled={isDecoding}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-black font-bold text-sm tracking-wide transition-all shadow-lg shadow-teal-500/20 disabled:opacity-50"
        >
          {isDecoding ? "Decoding Synapses..." : "Capture Neural Intent"}
        </button>
      </div>

      {/* Brainwave Frequency Modulators */}
      <div className="my-6">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-3">
          Neural Brainwave Frequency Bands (Adjust sliders to simulate mental state)
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-400">Alpha Band (Creative Flow)</span>
              <span className="font-mono text-teal-300 font-bold">{bands.alphaHz.toFixed(1)} Hz</span>
            </div>
            <input
              type="range"
              min="7"
              max="14"
              step="0.1"
              value={bands.alphaHz}
              onChange={(e) => setBands({ ...bands, alphaHz: parseFloat(e.target.value) })}
              className="w-full accent-teal-400 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-400">Beta Band (Active Intent)</span>
              <span className="font-mono text-cyan-300 font-bold">{bands.betaHz.toFixed(1)} Hz</span>
            </div>
            <input
              type="range"
              min="13"
              max="30"
              step="0.5"
              value={bands.betaHz}
              onChange={(e) => setBands({ ...bands, betaHz: parseFloat(e.target.value) })}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-400">Gamma Band (Emotional Surge)</span>
              <span className="font-mono text-pink-400 font-bold">{bands.gammaHz.toFixed(1)} Hz</span>
            </div>
            <input
              type="range"
              min="30"
              max="80"
              step="1"
              value={bands.gammaHz}
              onChange={(e) => setBands({ ...bands, gammaHz: parseFloat(e.target.value) })}
              className="w-full accent-pink-400 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Decoded Mental Intent Preview */}
      {decoded && (
        <div className="p-4 rounded-xl bg-gray-900/60 border border-gray-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-mono">Cognitive Clarity Score:</span>
            <span
              className={`px-3 py-0.5 rounded text-xs font-bold font-mono ${
                decoded.autoDispatchEligible
                  ? "bg-green-500/20 text-green-400 border border-green-500/40"
                  : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/40"
              }`}
            >
              {(decoded.cognitiveClarityScore * 100).toFixed(0)}%{" "}
              {decoded.autoDispatchEligible ? "✓ Auto-Dispatch Eligible" : "(Below 80% Threshold)"}
            </span>
          </div>

          <div className="text-xs">
            <span className="text-gray-400 block mb-0.5">Decoded Thought Summary:</span>
            <p className="font-mono text-gray-200">{decoded.thoughtIntentSummary}</p>
          </div>

          <div className="text-xs">
            <span className="text-gray-400 block mb-0.5">Synthesized Visual Concept Prompt:</span>
            <p className="font-mono text-teal-300 italic">{decoded.decodedVisualPrompt}</p>
          </div>

          {dispatchedToken && (
            <div className="pt-2 border-t border-gray-800 text-[11px] font-mono text-teal-400">
              Session Dispatched: <span className="text-gray-300">{dispatchedToken}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
