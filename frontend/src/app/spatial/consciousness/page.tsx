import React from "react";
import { Metadata } from "next";
import { ConsciousnessGridCanvas } from "@/components/features/consciousness/ConsciousnessGridCanvas";
import { V24SubsystemNav } from "@/components/features/v24/V24SubsystemNav";

export const metadata: Metadata = {
  title: "AniMind Consciousness Grid | Universal Cognitive Synapse Network",
  description:
    "Universal cognitive consciousness grid synchronizing 512-dimensional neural vectors across millions of global anime co-creators with sub-1ms routing.",
};

export default function ConsciousnessGridPage() {
  return (
    <div className="min-h-screen bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <V24SubsystemNav />

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            AniMind <span className="text-cyan-400">Consciousness Grid</span>
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            AniVerse V24 Universal Omnipresent Mind Grid — 512-dimensional collective telepathic co-presence engine & sub-1ms premiere climax modulation.
          </p>
        </div>

        <ConsciousnessGridCanvas />
      </div>
    </div>
  );
}
