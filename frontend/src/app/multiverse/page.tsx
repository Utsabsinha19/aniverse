import React from "react";
import { Metadata } from "next";
import { MultiverseTimelineGraph } from "@/components/features/multiverse/MultiverseTimelineGraph";
import { HapticFeedbackTester } from "@/components/features/haptics/HapticFeedbackProvider";
import { ModelEvolutionDashboard } from "@/components/features/studio/ModelEvolutionDashboard";

export const metadata: Metadata = {
  title: "AniMultiverse AI — Autonomous Infinite Narrative Realities | AniVerse",
  description: "Explore parallel story universes, dynamic temporal timeline branching, and neural haptic feedback.",
};

export default function MultiversePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          Autonomous Infinite Multiverse & Temporal Shannon Entropy
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400">
          AniMultiverse AI Engine
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Branch infinite alternate anime timelines in real time. Inspect temporal divergence points,
          guard against narrative paradoxes, and experience bio-digital neural haptic feedback.
        </p>
      </div>

      {/* Main Multiverse Graph */}
      <MultiverseTimelineGraph projectId="proj-shibuya-singularity" />

      {/* Tactile Haptic Testing HUD */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-200">
          Tactile Haptic Immersion & Bio-Feedback
        </h2>
        <HapticFeedbackTester />
      </div>

      {/* AI Studio Evolution & Quality Benchmarking */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-200">
          Self-Evolving AI Studio & Model Telemetry
        </h2>
        <ModelEvolutionDashboard />
      </div>
    </div>
  );
}
