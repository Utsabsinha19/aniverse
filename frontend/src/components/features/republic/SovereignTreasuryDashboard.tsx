"use client";

import React, { useState } from "react";
import {
  calculateComputeGrantEquivalents,
  ComputeGrantBreakdown,
  CreatorRepublicProposal,
} from "@/core/clients/republic-treasury";
import { submitRepublicProposalAction } from "@/app/actions/republic-treasury";

export const SovereignTreasuryDashboard: React.FC = () => {
  const [balance] = useState(2500000.0);
  const [allocated] = useState(450000.0);
  const [proposalTitle, setProposalTitle] = useState("");
  const [grantAmount, setGrantAmount] = useState<string>("8000");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [proposals, setProposals] = useState<CreatorRepublicProposal[]>([
    {
      id: "prop-001",
      proposer_id: "user-neo-creator",
      title: "Cyber-Samurai 60 FPS RIFE Animation Rendering Grant",
      grant_request_usd: 12000,
      status: "APPROVED",
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: "prop-002",
      proposer_id: "user-indie-mangaka",
      title: "Tokyo Ghost Chronicles Multilingual AI Dubbing Pipeline",
      grant_request_usd: 5000,
      status: "PENDING",
      created_at: new Date(Date.now() - 3600000).toISOString(),
    },
  ]);

  const equivalents: ComputeGrantBreakdown = calculateComputeGrantEquivalents(
    parseFloat(grantAmount) || 0
  );

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalTitle || !grantAmount) return;

    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("title", proposalTitle);
      fd.append("grantRequestUsd", grantAmount);

      const res = await submitRepublicProposalAction(fd);
      if (res.success && res.proposal) {
        setProposals([res.proposal, ...proposals]);
        setProposalTitle("");
      }
    } catch (err) {
      console.error("Proposal submit error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-gray-950/80 p-6 backdrop-blur-xl shadow-2xl shadow-amber-950/20 text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-amber-400 animate-pulse" />
            <h2 className="text-xl font-bold tracking-wider text-amber-400">
              AniRepublic Sovereign Treasury
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Decentralized Autonomous Creator Republic Treasury & Automated Serverless GPU Compute Grants
          </p>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <span className="text-xs text-gray-400">Genesis Fund Balance</span>
            <div className="text-xl font-mono font-bold text-green-400">
              ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-gray-400">Allocated Grants</span>
            <div className="text-xl font-mono font-bold text-amber-300">
              ₹{allocated.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      </div>

      {/* Grant Proposal Submission Form */}
      <form onSubmit={handleSubmitProposal} className="my-6 p-4 rounded-xl bg-gray-900/60 border border-gray-800">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Request Serverless GPU Compute Grant
        </h3>
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <input
            type="text"
            value={proposalTitle}
            onChange={(e) => setProposalTitle(e.target.value)}
            className="flex-1 px-4 py-2 rounded-xl bg-gray-950 border border-gray-700 text-white text-sm focus:border-amber-500 focus:outline-none"
            placeholder="Proposal title (e.g. 12-Episode Cyberpunk Anime Render)"
            required
          />
          <input
            type="number"
            value={grantAmount}
            onChange={(e) => setGrantAmount(e.target.value)}
            className="w-full sm:w-36 px-4 py-2 rounded-xl bg-gray-950 border border-gray-700 text-white text-sm font-mono focus:border-amber-500 focus:outline-none"
            placeholder="Amount (₹)"
            min="100"
            max="100000"
            required
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-black font-bold text-sm tracking-wide transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
          >
            {isSubmitting ? "Submitting..." : "Submit Proposal"}
          </button>
        </div>

        {/* Compute Equivalents Preview */}
        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-800 text-xs font-mono">
          <div>
            <span className="text-gray-400 block">Nvidia H100 Compute:</span>
            <span className="text-amber-300 font-bold">{equivalents.h100GpuHours} Hours</span>
          </div>
          <div>
            <span className="text-gray-400 block">vLLM Inference Capacity:</span>
            <span className="text-cyan-300 font-bold">{equivalents.vllmTokenEquivalentsM}M Tokens</span>
          </div>
          <div>
            <span className="text-gray-400 block">SDXL Generation Output:</span>
            <span className="text-pink-300 font-bold">{equivalents.sdxlGenerationPanels} Panels</span>
          </div>
        </div>
      </form>

      {/* Active Proposals List */}
      <div>
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-3">
          Live Community Republic Proposals
        </span>
        <div className="space-y-2">
          {proposals.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between p-3.5 rounded-xl border border-gray-800 bg-gray-900/40 hover:border-amber-500/30 transition-colors"
            >
              <div>
                <h4 className="text-sm font-bold text-gray-200">{p.title}</h4>
                <span className="text-[11px] font-mono text-gray-400">
                  Grant: <span className="text-amber-300">₹{p.grant_request_usd.toLocaleString()}</span>
                </span>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold font-mono ${
                  p.status === "APPROVED"
                    ? "bg-green-500/20 text-green-400 border border-green-500/40"
                    : p.status === "DISBURSED"
                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/40"
                    : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/40"
                }`}
              >
                {p.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
