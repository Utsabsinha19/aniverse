import React from "react";
import { Metadata } from "next";
import { CharacterSentienceCanvas } from "@/components/features/sentience/CharacterSentienceCanvas";

export const metadata: Metadata = {
  title: "AniMind Sentience Engine — Evolving AI Characters | AniVerse",
  description: "Interact with neuromorphic sentient anime characters with persistent episodic memory and dynamic emotion dynamics.",
};

export default function SentiencePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-300 text-xs font-mono">
          <span className="h-2 w-2 rounded-full bg-pink-400 animate-pulse" />
          Neuromorphic Memory Graph & Sentience Dynamics
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400">
          AniMind Sentience Engine
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          AI characters that truly remember you. Evolving personalities, emotional dynamics (Joy, Trust, Fear, Anger),
          and persistent episodic memory graphs across manga, WebXR holodecks, and live streams.
        </p>
      </div>

      {/* Main Sentience Canvas */}
      <CharacterSentienceCanvas
        characterId="char-aoi-singularity"
        characterName="Aoi Tachibana"
        userId="user-sentience-alpha"
        initialRelationshipLevel={3}
      />
    </div>
  );
}
