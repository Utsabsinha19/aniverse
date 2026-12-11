import React from "react";
import { Metadata } from "next";
import { OmnipresentShieldDashboard } from "@/components/features/security/OmnipresentShieldDashboard";
import { V24SubsystemNav } from "@/components/features/v24/V24SubsystemNav";

export const metadata: Metadata = {
  title: "AniGuard Omnipresent Shield | Post-Singularity Cognitive Safety & 5-Tier Circuit Breaker",
  description:
    "Post-singularity ethical safety guard enforcing non-manipulative cognitive feedback, preventing artificial addiction loops, and governing a 5-tier resilient upstream circuit breaker.",
};

export default function OmnipresentShieldPage() {
  return (
    <div className="min-h-screen bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <V24SubsystemNav />

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            AniGuard <span className="text-rose-400">Omnipresent Shield</span>
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            AniVerse V24 Autonomous Infrastructure — Real-time cognitive ethics audits, anti-dopamine addiction protection, and 5-tier upstream circuit breaker mesh.
          </p>
        </div>

        <OmnipresentShieldDashboard />
      </div>
    </div>
  );
}
