import React from "react";
import { Metadata } from "next";
import { SovereignFranchiseDashboard } from "@/components/features/franchise/SovereignFranchiseDashboard";
import { V24SubsystemNav } from "@/components/features/v24/V24SubsystemNav";

export const metadata: Metadata = {
  title: "AniFranchise Sovereign | Autonomous Zero-Human Media Syndicates",
  description:
    "Autonomous decentralized franchise ledgers distributing automated liquid yields, watcher dividends, and multi-cosmos IP licensing.",
};

export default function FranchisePage() {
  return (
    <div className="min-h-screen bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <V24SubsystemNav />

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            AniFranchise <span className="text-emerald-400">Sovereign Syndicates</span>
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            AniVerse V24 Autonomous Media Ledgers — Zero-human franchises, automated staker yield dividends, and AI showrunner swarms.
          </p>
        </div>

        <SovereignFranchiseDashboard />
      </div>
    </div>
  );
}
