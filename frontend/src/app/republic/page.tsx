import React from "react";
import { Metadata } from "next";
import { SovereignTreasuryDashboard } from "@/components/features/republic/SovereignTreasuryDashboard";
import { EthicsAuditMonitor } from "@/components/features/security/EthicsAuditMonitor";

export const metadata: Metadata = {
  title: "AniRepublic Sovereign Treasury | Decentralized Creator Republic",
  description:
    "Community sovereign fund management and automated AI GPU compute credit grants for manga creators and indie studios.",
};

export default function RepublicPage() {
  return (
    <div className="min-h-screen bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Creator <span className="text-amber-400">Republic Treasury</span> & Singularity Ethics
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            AniVerse V23 sovereign creator fund, serverless GPU compute grants, and post-singularity ethics shield.
          </p>
        </div>

        <SovereignTreasuryDashboard />

        <EthicsAuditMonitor />
      </div>
    </div>
  );
}
