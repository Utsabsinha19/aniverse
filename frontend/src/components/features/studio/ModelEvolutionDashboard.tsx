"use client";

import React, { useState } from "react";
import {
  evaluateModelQualityBenchmark,
  generateFineTuningAdvice,
  ModelBenchmarkMetrics,
  FineTuningRecommendation,
} from "@/core/clients/self-evolve";

interface ModelEvolutionDashboardProps {
  initialBenchmark?: ModelBenchmarkMetrics;
}

export function ModelEvolutionDashboard({
  initialBenchmark = {
    panelArtQuality: 0.88,
    voiceDubNaturalness: 0.84,
    motionSmoothness: 0.91,
    audienceRetentionRate: 0.82,
    compositeStudioScore: 86.8,
  },
}: ModelEvolutionDashboardProps) {
  const [benchmark, setBenchmark] = useState<ModelBenchmarkMetrics>(initialBenchmark);
  const [recommendation, setRecommendation] = useState<FineTuningRecommendation>(
    generateFineTuningAdvice(initialBenchmark)
  );
  const [isBenchmarking, setIsBenchmarking] = useState<boolean>(false);

  const handleRunBenchmark = async () => {
    setIsBenchmarking(true);
    try {
      // Simulate real-time inference telemetry evaluation
      const p = 0.85 + Math.random() * 0.1;
      const v = 0.82 + Math.random() * 0.12;
      const m = 0.88 + Math.random() * 0.08;
      const r = 0.80 + Math.random() * 0.14;

      const evalResult = evaluateModelQualityBenchmark(p, v, m, r);
      const advice = generateFineTuningAdvice(evalResult);

      setBenchmark(evalResult);
      setRecommendation(advice);
    } finally {
      setIsBenchmarking(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-xl p-6 shadow-2xl text-white space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-indigo-400 animate-pulse" />
            <h3 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400">
              AniStudio Self-Evolve — Closed-Loop Benchmark
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated Model Telemetry, Gradient Drift Prevention & LoRA Fine-Tuning Advice
          </p>
        </div>

        <button
          onClick={handleRunBenchmark}
          disabled={isBenchmarking}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-40 shadow-lg shadow-indigo-500/20"
        >
          {isBenchmarking ? "Evaluating Gradients..." : "⚡ Run Real-Time Benchmark"}
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
          <div className="text-xs text-slate-400">Panel Art Quality</div>
          <div className="text-2xl font-bold font-mono text-cyan-400">
            {(benchmark.panelArtQuality * 100).toFixed(0)}%
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-400 transition-all duration-500"
              style={{ width: `${benchmark.panelArtQuality * 100}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
          <div className="text-xs text-slate-400">Voice Naturalness</div>
          <div className="text-2xl font-bold font-mono text-pink-400">
            {(benchmark.voiceDubNaturalness * 100).toFixed(0)}%
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-pink-400 transition-all duration-500"
              style={{ width: `${benchmark.voiceDubNaturalness * 100}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
          <div className="text-xs text-slate-400">Motion Smoothness</div>
          <div className="text-2xl font-bold font-mono text-purple-400">
            {(benchmark.motionSmoothness * 100).toFixed(0)}%
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-400 transition-all duration-500"
              style={{ width: `${benchmark.motionSmoothness * 100}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
          <div className="text-xs text-slate-400">Audience Retention</div>
          <div className="text-2xl font-bold font-mono text-emerald-400">
            {(benchmark.audienceRetentionRate * 100).toFixed(0)}%
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${benchmark.audienceRetentionRate * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Composite Health & Recommendations Banner */}
      <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-slate-200">Composite Studio Quality Score:</span>
            <span className="text-base font-bold font-mono text-cyan-300">
              {benchmark.compositeStudioScore} / 100
            </span>
          </div>

          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
              recommendation.status === "OPTIMAL"
                ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                : "bg-amber-500/10 text-amber-300 border border-amber-500/30"
            }`}
          >
            {recommendation.status}
          </span>
        </div>

        <div className="text-xs font-mono text-slate-400 space-y-1">
          <div>Target LoRA Model: <span className="text-pink-300">{recommendation.fineTuneTargetModel}</span></div>
          <div>Suggested LR: <span className="text-cyan-300">{recommendation.suggestedLoRALearningRate}</span></div>
        </div>

        <div className="pt-2 border-t border-white/5">
          <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
            {recommendation.recommendedActions.map((act, i) => (
              <li key={i}>{act}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
