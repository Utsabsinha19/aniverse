"use client";

import React, { createContext, useContext, useState } from "react";
import {
  HapticPatternCode,
  synthesizeHapticPattern,
  TactilePulseSpec,
} from "@/core/clients/haptics";

interface HapticContextType {
  triggerHaptic: (pattern: HapticPatternCode, intensity?: number) => void;
  activePulse: TactilePulseSpec | null;
}

const HapticContext = createContext<HapticContextType>({
  triggerHaptic: () => {},
  activePulse: null,
});

export function HapticFeedbackProvider({ children }: { children: React.ReactNode }) {
  const [activePulse, setActivePulse] = useState<TactilePulseSpec | null>(null);

  const triggerHaptic = (pattern: HapticPatternCode, intensity: number = 1.0) => {
    const pulse = synthesizeHapticPattern(pattern, intensity);
    setActivePulse(pulse);

    // If browser supports navigator.vibrate
    if (typeof window !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(pulse.vibrationSequenceMs);
      } catch (err) {
        console.warn("navigator.vibrate call bypassed", err);
      }
    }

    // Reset pulse after duration
    setTimeout(() => {
      setActivePulse(null);
    }, 600);
  };

  return (
    <HapticContext.Provider value={{ triggerHaptic, activePulse }}>
      {children}
    </HapticContext.Provider>
  );
}

export function useHaptics() {
  return useContext(HapticContext);
}

/**
 * Interactive Tactile Immersion Tester component.
 */
export function HapticFeedbackTester() {
  const { triggerHaptic, activePulse } = useHaptics();
  const [selectedIntensity, setSelectedIntensity] = useState<number>(1.0);

  const presets: Array<{ code: HapticPatternCode; label: string; icon: string }> = [
    { code: "SWORD_PARRY", label: "Sword Clash", icon: "⚔️" },
    { code: "RAINFALL", label: "Rain Droplets", icon: "🌧️" },
    { code: "AURA_SURGE", label: "Aura Surge", icon: "✨" },
    { code: "SONIC_SHOCKWAVE", label: "Shockwave", icon: "💥" },
    { code: "HEARTBEAT_PULSE", label: "Heartbeat", icon: "💓" },
  ];

  return (
    <div className="p-5 rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-xl text-white space-y-4">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${activePulse ? "bg-pink-400 animate-ping" : "bg-emerald-400"}`} />
            <h4 className="font-bold text-sm tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-cyan-400">
              AniTouch Haptics — Tactile Immersion Loop
            </h4>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Multi-Device Neural Vibration & VR Haptic Vest Actuators
          </p>
        </div>

        <div className="text-xs font-mono text-cyan-300">
          Intensity: {(selectedIntensity * 100).toFixed(0)}%
        </div>
      </div>

      {/* Preset Action Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {presets.map((p) => (
          <button
            key={p.code}
            onClick={() => triggerHaptic(p.code, selectedIntensity)}
            className="p-3 rounded-xl border border-white/10 bg-white/5 hover:border-pink-500/40 hover:bg-pink-500/10 transition-all flex flex-col items-center gap-1.5 text-center active:scale-95"
          >
            <span className="text-xl">{p.icon}</span>
            <span className="text-xs font-medium text-slate-200">{p.label}</span>
          </button>
        ))}
      </div>

      {/* Active Pulse Telemetry Banner */}
      {activePulse && (
        <div className="p-3 rounded-xl bg-pink-950/30 border border-pink-500/30 text-xs font-mono flex items-center justify-between text-pink-200 animate-pulse">
          <div>
            <span className="font-bold">Active:</span> {activePulse.patternCode} ({activePulse.frequencyHz} Hz)
          </div>
          <div className="text-slate-400 text-[11px]">{activePulse.description}</div>
        </div>
      )}
    </div>
  );
}
