"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  calculateBiometricSceneAdaptation,
  type AdaptedSceneParams,
} from "@/core/clients/biometric";

interface EmotionAdaptationLayerProps {
  onParamsAdapted?: (params: AdaptedSceneParams) => void;
}

export default function EmotionAdaptationLayer({
  onParamsAdapted,
}: EmotionAdaptationLayerProps) {
  const [isConnected, setIsConnected] = useState(true);
  const [heartRate, setHeartRate] = useState(82);
  const [focusIndex, setFocusIndex] = useState(0.78);

  const adapted = useMemo(
    () => calculateBiometricSceneAdaptation(heartRate, focusIndex),
    [heartRate, focusIndex]
  );

  const onParamsAdaptedRef = useRef(onParamsAdapted);
  onParamsAdaptedRef.current = onParamsAdapted;

  useEffect(() => {
    onParamsAdaptedRef.current?.(adapted);
  }, [adapted]);

  // Simulate physiological pulse fluctuations
  useEffect(() => {
    if (!isConnected) return;
    const interval = setInterval(() => {
      setHeartRate((prev) =>
        Math.min(130, Math.max(60, prev + Math.floor(Math.random() * 7 - 3)))
      );
      setFocusIndex((prev) =>
        Number(Math.min(1.0, Math.max(0.2, prev + (Math.random() * 0.08 - 0.04))).toFixed(2))
      );
    }, 2000);

    return () => clearInterval(interval);
  }, [isConnected]);

  return (
    <div className="relative rounded-3xl border border-line bg-panel/80 p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
      {/* Ambience */}
      <div className="absolute top-0 right-0 h-48 w-48 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-3 w-3 rounded-full bg-purple-400 animate-pulse" />
            <h3 className="font-display text-xl font-bold tracking-wide text-ink">
              AniSense BCI • Biometric Emotion Playback Adaptation
            </h3>
          </div>
          <p className="mt-1 text-xs text-ink-dim font-mono">
            Web Bluetooth / WebHID Smartwatch & EEG Sensor Ingestion • Dynamic Audio/Visual Calibration
          </p>
        </div>

        <button
          onClick={() => setIsConnected(!isConnected)}
          className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-all ${
            isConnected
              ? "border-purple-500/40 bg-purple-500/10 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.25)]"
              : "border-line bg-void text-ink-dim"
          }`}
        >
          {isConnected ? "🫀 BCI Sensor Connected" : "🔌 Connect Sensor"}
        </button>
      </div>

      {/* Sensor Metrics & Dynamic Calibration Grid */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Heart Rate */}
        <div className="rounded-2xl border border-line bg-void/80 p-4 flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-dim">
            Heart Rate (BPM)
          </span>
          <div className="flex items-baseline gap-2 my-2">
            <span className="font-display text-3xl font-black text-pink">
              {heartRate}
            </span>
            <span className="text-xs font-mono text-ink-dim">bpm</span>
          </div>
          <span className="text-[10px] font-mono text-pink/80">
            {heartRate > 95 ? "High Arousal • Combat Tension" : "Resting Basal Rate"}
          </span>
        </div>

        {/* Focus Index */}
        <div className="rounded-2xl border border-line bg-void/80 p-4 flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-dim">
            Cognitive Focus Index
          </span>
          <div className="flex items-baseline gap-2 my-2">
            <span className="font-display text-3xl font-black text-cyan">
              {(focusIndex * 100).toFixed(0)}%
            </span>
            <span className="text-xs font-mono text-ink-dim">EEG Flow</span>
          </div>
          <span className="text-[10px] font-mono text-cyan/80">
            {focusIndex > 0.65 ? "Deep Immersion" : "Attention Drifting"}
          </span>
        </div>

        {/* Adapted Color Warmth */}
        <div className="rounded-2xl border border-line bg-void/80 p-4 flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-dim">
            Color Grading Temp
          </span>
          <div className="flex items-baseline gap-2 my-2">
            <span className="font-display text-3xl font-black text-yellow-400">
              {adapted.colorWarmthKelvin}
            </span>
            <span className="text-xs font-mono text-ink-dim">K</span>
          </div>
          <span className="text-[10px] font-mono text-yellow-400/80">
            {adapted.colorWarmthKelvin < 5500 ? "Adrenaline Warm Filter" : "Neutral Film Grade"}
          </span>
        </div>

        {/* OST Dynamic Multiplier */}
        <div className="rounded-2xl border border-line bg-void/80 p-4 flex flex-col justify-between">
          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-dim">
            OST Bass & Volume
          </span>
          <div className="flex items-baseline gap-2 my-2">
            <span className="font-display text-3xl font-black text-white">
              {adapted.ostVolumeMultiplier}x
            </span>
            <span className="text-xs font-mono text-ink-dim">Boost</span>
          </div>
          <span className="text-[10px] font-mono text-ink-faint">
            Pacing: {adapted.pacingCutSpeedMultiplier}x cut rate
          </span>
        </div>
      </div>

      {/* Recommended Mood Mode */}
      <div className="relative z-10 mt-4 rounded-xl border border-purple-500/30 bg-purple-500/5 p-3 flex items-center justify-between text-xs font-mono">
        <span className="text-ink-dim">Active Psychological State:</span>
        <span className="font-bold text-purple-400 bg-purple-500/20 px-3 py-1 rounded-lg border border-purple-500/40">
          {adapted.recommendedMood}
        </span>
      </div>
    </div>
  );
}
