import React from "react";
import { Metadata } from "next";
import { SubAtomicMatterCanvas } from "@/components/features/matter/SubAtomicMatterCanvas";
import { V24SubsystemNav } from "@/components/features/v24/V24SubsystemNav";

export const metadata: Metadata = {
  title: "AniMatter Synth | Sub-Atomic Physics & Haptic Reality Engine",
  description:
    "Sub-atomic physical haptic particle simulation engine materializing digital anime worlds into tactile, high-density matter at 120 FPS.",
};

export default function MatterSynthPage() {
  return (
    <div className="min-h-screen bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <V24SubsystemNav />

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            AniMatter <span className="text-pink-400">Sub-Atomic Synth</span>
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            AniVerse V24 Spatial Reality Engine — Real-time material substrate crystallization, thermal permittivity & 120 FPS micro-particle solver.
          </p>
        </div>

        <SubAtomicMatterCanvas />
      </div>
    </div>
  );
}
