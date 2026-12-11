import React from "react";
import { Metadata } from "next";
import { SovereignStakingCard } from "@/components/features/sovereign/SovereignStakingCard";

export const metadata: Metadata = {
  title: "AniSovereign Token — Creator Co-Op Staking & Governance | AniVerse",
  description: "Stake sovereign creator co-op tokens, participate in decentralized IP governance, and earn programmatic yields.",
};

export default function SovereignCoopPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono">
          <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
          Sovereign Token Ledger & Zero-Knowledge Staking
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-500">
          AniSovereign Creator Co-Op
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Stake your creator tokens to gain on-chain voting power, unlock high-yield micro-equity distributions,
          and participate in decentralized IP co-op governance.
        </p>
      </div>

      {/* Main Staking Card */}
      <SovereignStakingCard />
    </div>
  );
}
