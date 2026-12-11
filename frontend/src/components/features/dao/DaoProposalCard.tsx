"use client";

import React, { useState } from "react";
import { DaoProposal } from "@/core/clients/dao-governance";

interface DaoProposalCardProps {
  proposal: DaoProposal;
  currentUserId?: string;
  onVoteSuccess?: () => void;
}

export function DaoProposalCard({
  proposal,
  currentUserId = "user-dao-voter",
  onVoteSuccess,
}: DaoProposalCardProps) {
  const [votesFor, setVotesFor] = useState<number>(proposal.votes_for);
  const [votesAgainst, setVotesAgainst] = useState<number>(proposal.votes_against);
  const [userVote, setUserVote] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const totalVotes = votesFor + votesAgainst;
  const quorumPercent = Math.min(
    100,
    Math.round((totalVotes / (proposal.quorum_threshold || 1)) * 100)
  );
  const forPercent = totalVotes > 0 ? Math.round((votesFor / totalVotes) * 100) : 0;

  const handleVote = async (choice: "FOR" | "AGAINST" | "ABSTAIN") => {
    if (isSubmitting || userVote) return;
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/dao/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proposalId: proposal.id,
          userId: currentUserId,
          voteChoice: choice,
          votingPower: 1,
        }),
      });

      if (res.ok) {
        setUserVote(choice);
        if (choice === "FOR") setVotesFor((v) => v + 1);
        if (choice === "AGAINST") setVotesAgainst((v) => v + 1);
        if (onVoteSuccess) onVoteSuccess();
      }
    } catch (err) {
      console.error("Failed to cast vote", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "CANONICAL_ARC":
        return "bg-pink-500/10 text-pink-400 border-pink-500/30";
      case "TREASURY_GRANT":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "STUDIO_COOP":
        return "bg-cyan-500/10 text-cyan-400 border-cyan-500/30";
      default:
        return "bg-purple-500/10 text-purple-400 border-purple-500/30";
    }
  };

  return (
    <div className="rounded-xl border border-white/10 bg-slate-950/70 backdrop-blur-md p-5 text-white hover:border-white/20 transition-all space-y-4">
      {/* Category badge & Status */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`px-2.5 py-0.5 rounded-full text-xs font-mono border ${getCategoryColor(
            proposal.category
          )}`}
        >
          {proposal.category.replace("_", " ")}
        </span>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded ${
            proposal.status === "ACTIVE"
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-slate-800 text-slate-400"
          }`}
        >
          {proposal.status}
        </span>
      </div>

      {/* Title & Description */}
      <div>
        <h4 className="font-bold text-base tracking-wide text-slate-100">{proposal.title}</h4>
        <p className="text-xs text-slate-400 mt-1 line-clamp-3 leading-relaxed">
          {proposal.description}
        </p>
      </div>

      {/* Vote breakdown bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-cyan-400 font-bold">FOR {forPercent}% ({votesFor})</span>
          <span className="text-pink-400 font-bold">AGAINST {100 - forPercent}% ({votesAgainst})</span>
        </div>
        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden flex">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-teal-400 transition-all duration-500"
            style={{ width: `${forPercent}%` }}
          />
          <div
            className="h-full bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-500"
            style={{ width: `${100 - forPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-slate-400">
          <span>Quorum: {totalVotes} / {proposal.quorum_threshold}</span>
          <span>{quorumPercent}% reached</span>
        </div>
      </div>

      {/* Voting actions */}
      <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
        {userVote ? (
          <div className="text-xs font-mono text-cyan-300">
            ✓ Your Vote Cast: <span className="font-bold">{userVote}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 w-full">
            <button
              onClick={() => handleVote("FOR")}
              disabled={isSubmitting}
              className="flex-1 py-1.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-medium transition-colors disabled:opacity-50"
            >
              Vote FOR
            </button>
            <button
              onClick={() => handleVote("AGAINST")}
              disabled={isSubmitting}
              className="flex-1 py-1.5 rounded-lg bg-pink-500/10 hover:bg-pink-500/20 border border-pink-500/30 text-pink-300 text-xs font-medium transition-colors disabled:opacity-50"
            >
              Vote AGAINST
            </button>
            <button
              onClick={() => handleVote("ABSTAIN")}
              disabled={isSubmitting}
              className="py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-400 text-xs transition-colors disabled:opacity-50"
            >
              Abstain
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
