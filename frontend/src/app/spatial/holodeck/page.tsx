import React from "react";
import { Metadata } from "next";
import { HolodeckVolumetricCanvas } from "@/components/features/spatial/HolodeckVolumetricCanvas";
import { BciCognitiveMonitor } from "@/components/features/bci/BciCognitiveMonitor";

export const metadata: Metadata = {
  title: "AniHolodeck 4K — 4D Volumetric Spatial Experience | AniVerse",
  description: "Next-generation 4D-DNeRF volumetric video and neural brain-computer interface spatial studio.",
};

export default function HolodeckPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Hero Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          WebGPU 4D-DNeRF & BCI Direct Neural Link
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500">
          AniHolodeck 4K Volumetric Stage
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Step inside anime scenes with 4D volumetric stream rasterization at 120 FPS. Orbit action sequences,
          freeze critical frames, and experience real-time cognitive feedback adaptation via direct neural telemetry.
        </p>
      </div>

      {/* Main Holodeck Canvas Viewport */}
      <HolodeckVolumetricCanvas projectId="project-singularity-01" />

      {/* Direct Neural BCI Monitor */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-200">
          Neural Immersion & Cognitive Feedback Loop
        </h2>
        <BciCognitiveMonitor userId="user-holodeck-alpha" />
      </div>
    </div>
  );
}
