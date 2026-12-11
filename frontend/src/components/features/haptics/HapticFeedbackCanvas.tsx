"use client";

import React, { useState } from "react";
import {
  synthesizeHapticPattern,
  HapticPatternCode,
  TactilePulseSpec,
} from "@/core/clients/haptics";
import { recordHapticPatternAction } from "@/app/actions/haptics";

export const HapticFeedbackCanvas: React.FC = () => {
  const [activePattern, setActivePattern] = useState<HapticPatternCode>("SWORD_PARRY");
  const [intensity, setIntensity] = useState<number>(0.9);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentPulse, setCurrentPulse] = useState<TactilePulseSpec | null>(null);

  const patterns: { code: HapticPatternCode; label: string; icon: string }[] = [
    { code: "SWORD_PARRY", label: "Katana Deflection", icon: "⚔️" },
    { code: "AURA_SURGE", label: "Super Saiyan Aura", icon: "⚡" },
    { code: "RAINFALL", label: "Neo-Tokyo Rain", icon: "🌧️" },
    { code: "SONIC_SHOCKWAVE", label: "Sonic Boom", icon: "💥" },
    { code: "HEARTBEAT_PULSE", label: "Battle Pulse", icon: "💓" },
  ];

  const handleTriggerPulse = async (patternCode: HapticPatternCode) => {
    setActivePattern(patternCode);
    setIsPlaying(true);

    const pulse = synthesizeHapticPattern(patternCode, intensity);
    setCurrentPulse(pulse);

    // Hardware vibration if supported
    if (typeof window !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(pulse.vibrationSequenceMs);
      } catch {
        // Safe fallback
      }
    }

    try {
      const fd = new FormData();
      fd.append("userId", "user-haptic-demo");
      fd.append("patternCode", patternCode);
      fd.append("intensity", intensity.toString());
      fd.append("durationMs", "180");
      await recordHapticPatternAction(fd);
    } catch (err) {
      console.error("Haptic log error:", err);
    } finally {
      setTimeout(() => setIsPlaying(false), 300);
    }
  };

  return (
    <div className="rounded-2xl border border-purple-500/30 bg-gray-950/80 p-6 backdrop-blur-xl shadow-2xl shadow-purple-950/20 text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-purple-400 animate-pulse" />
            <h2 className="text-xl font-bold tracking-wider text-purple-400">
              AniTouch Bio-Haptic Feedback Canvas
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Bio-Digital Neural Haptic Feedback & Tactile Vibration Pulse Synthesis
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400">Intensity: {Math.round(intensity * 100)}%</span>
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.05"
            value={intensity}
            onChange={(e) => setIntensity(parseFloat(e.target.value))}
            className="accent-purple-400 cursor-pointer"
          />
        </div>
      </div>

      {/* Pattern Selector Grid */}
      <div className="my-6">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-3">
          Select Tactile Vibration Waveform
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {patterns.map((p) => (
            <button
              key={p.code}
              onClick={() => handleTriggerPulse(p.code)}
              className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                activePattern === p.code
                  ? "border-purple-400 bg-purple-950/40 text-white shadow-lg shadow-purple-950/30 scale-105"
                  : "border-gray-800 bg-gray-900/40 text-gray-400 hover:border-gray-700"
              }`}
            >
              <span className="text-2xl">{p.icon}</span>
              <span className="text-xs font-bold">{p.label}</span>
              <span className="text-[10px] text-gray-500 font-mono">{p.code}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Waveform Spec Preview */}
      {currentPulse && (
        <div className="p-4 rounded-xl bg-gray-900/60 border border-gray-800 text-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400">Synthesized Frequency:</span>
            <span className="font-mono font-bold text-cyan-300">
              {currentPulse.frequencyHz} Hz
            </span>
          </div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400">Tactile Description:</span>
            <span className="font-mono text-gray-300">{currentPulse.description}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Pulse Waveform:</span>
            <span className="font-mono text-purple-300 font-bold">
              [{currentPulse.vibrationSequenceMs.join("ms, ")}ms]
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
