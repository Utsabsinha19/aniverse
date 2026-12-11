import React from "react";
import { Metadata } from "next";
import { DaoProposalCard } from "@/components/features/dao/DaoProposalCard";
import { DaoProposal } from "@/core/clients/dao-governance";

export const metadata: Metadata = {
  title: "AniDAO Governance — Decentralized Creator Guilds | AniVerse",
  description: "Participate in zero-knowledge on-chain governance, canonical story arc voting, and micro-equity distributions.",
};

const mockProposals: DaoProposal[] = [
  {
    id: "prop-01",
    creator_id: "user-creator-akira",
    title: "Canonize Arc: Cyber-Tokyo Singularity Uprising (Ch. 12 - 24)",
    description: "Authorize the official community canonization of the Singularity Uprising story arc, allocating 25,000 $ANIVERSE DAO treasury funds to the top 3 co-op artists.",
    category: "CANONICAL_ARC",
    quorum_threshold: 100,
    status: "ACTIVE",
    votes_for: 74,
    votes_against: 8,
    created_at: new Date().toISOString(),
  },
  {
    id: "prop-02",
    creator_id: "user-creator-rei",
    title: "Treasury Grant: Demucs v4 Hindi & Japanese Neural Dub Stem Models",
    description: "Fund serverless GPU fine-tuning for low-latency Demucs v4 voice isolation models to enhance global anime watch party accessibility.",
    category: "TREASURY_GRANT",
    quorum_threshold: 80,
    status: "ACTIVE",
    votes_for: 62,
    votes_against: 4,
    created_at: new Date().toISOString(),
  },
  {
    id: "prop-03",
    creator_id: "user-creator-kenji",
    title: "Co-Op Studio: Open-Source 4D-DNeRF Gaussian Splatting Shaders",
    description: "Release community WebGPU shaders for 120 FPS spatial holodeck rasterization under the AniVerse Creator License.",
    category: "STUDIO_COOP",
    quorum_threshold: 50,
    status: "PASSED",
    votes_for: 50,
    votes_against: 1,
    created_at: new Date().toISOString(),
  },
];

export default function DaoPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-mono">
          <span className="h-2 w-2 rounded-full bg-purple-400 animate-pulse" />
          On-Chain Zero-Knowledge Governance & Micro-Equity
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400">
          AniDAO Creator Governance
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Vote on canonical anime storylines, allocate DAO treasury grants, and share transparent micro-equity
          royalties powered by verified engagement metrics.
        </p>
      </div>

      {/* Treasury & Staking Stats Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-medium">DAO Treasury Balance</div>
          <div className="text-2xl font-bold font-mono text-cyan-400">2,450,000 $ANIVERSE</div>
          <div className="text-[11px] text-emerald-400">+12.4% this quarter</div>
        </div>
        <div className="p-5 rounded-xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-medium">Active Governance Proposals</div>
          <div className="text-2xl font-bold font-mono text-pink-400">2 Active • 14 Passed</div>
          <div className="text-[11px] text-slate-400">Average voter turnout: 78%</div>
        </div>
        <div className="p-5 rounded-xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-medium">Micro-Equity Distributed</div>
          <div className="text-2xl font-bold font-mono text-purple-400">₹348,200 INR</div>
          <div className="text-[11px] text-purple-300">Distributed to 1,280 creators</div>
        </div>
      </div>

      {/* Proposal Feed */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-200">Community Proposals</h2>
          <span className="text-xs text-slate-400 font-mono">Weighted Quadratic Voting Active</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockProposals.map((proposal) => (
            <DaoProposalCard key={proposal.id} proposal={proposal} />
          ))}
        </div>
      </div>
    </div>
  );
}
