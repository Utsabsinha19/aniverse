"use client";

import React, { useState } from "react";
import {
  MultiverseTimeline,
  calculateMultiverseEntropyScore,
} from "@/core/clients/multiverse";

interface MultiverseTimelineGraphProps {
  projectId?: string;
  initialTimelines?: MultiverseTimeline[];
}

export function MultiverseTimelineGraph({
  projectId = "proj-shibuya-singularity",
  initialTimelines = [
    {
      id: "tl-canon",
      project_id: "proj-shibuya-singularity",
      timeline_title: "Prime Timeline (Canonical Manga)",
      entropy_score: 0.0,
      branch_events: [],
    },
    {
      id: "tl-branch-1",
      project_id: "proj-shibuya-singularity",
      timeline_title: "Alternate Beta: Aoi Joins the Cyber-Syndicate",
      entropy_score: 1.44,
      branch_events: [
        {
          id: "ev-1",
          timeline_id: "tl-branch-1",
          branch_point_panel: 14,
          divergence_reason: "Aoi accepts the Syndicate data drive instead of shattering it.",
        },
      ],
    },
    {
      id: "tl-branch-2",
      project_id: "proj-shibuya-singularity",
      timeline_title: "Alternate Gamma: Ren Awakens Neural Radiance",
      entropy_score: 2.19,
      branch_events: [
        {
          id: "ev-2",
          timeline_id: "tl-branch-2",
          branch_point_panel: 22,
          divergence_reason: "Ren absorbs the quantum reactor core during the rooftop collapse.",
        },
      ],
    },
  ],
}: MultiverseTimelineGraphProps) {
  const [timelines, setTimelines] = useState<MultiverseTimeline[]>(initialTimelines);
  const [branchPanel, setBranchPanel] = useState<number>(18);
  const [divergenceReason, setDivergenceReason] = useState<string>("");
  const [isBranching, setIsBranching] = useState<boolean>(false);

  const entropy = calculateMultiverseEntropyScore(timelines.length);

  const handleBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!divergenceReason.trim() || isBranching) return;

    setIsBranching(true);
    const newTitle = `Alternate Delta: ${divergenceReason.slice(0, 26)}...`;

    try {
      const res = await fetch("/api/multiverse/branch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          branchPointPanel: branchPanel,
          divergenceReason,
          customTitle: newTitle,
        }),
      });

      const newTimeline: MultiverseTimeline = {
        id: `tl-dyn-${Date.now()}`,
        project_id: projectId,
        timeline_title: newTitle,
        entropy_score: entropy.entropyScore + 0.72,
        branch_events: [
          {
            id: `ev-dyn-${Date.now()}`,
            timeline_id: `tl-dyn-${Date.now()}`,
            branch_point_panel: branchPanel,
            divergence_reason: divergenceReason,
          },
        ],
      };

      setTimelines((prev) => [...prev, newTimeline]);
      setDivergenceReason("");
    } catch (err) {
      console.error("Branch failed", err);
    } finally {
      setIsBranching(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-xl p-6 shadow-2xl text-white space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h3 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400">
              AniMultiverse AI — Infinite Timeline Graph
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic Narrative Realities, Paradox Prevention & Shannon Entropy Telemetry
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-slate-400">Timelines: </span>
            <span className="text-cyan-400 font-bold">{timelines.length}</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-slate-400">Shannon Entropy: </span>
            <span className="text-purple-400 font-bold">{entropy.entropyScore} bits</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-emerald-400 font-bold">{entropy.divergenceComplexity}</span>
          </div>
        </div>
      </div>

      {/* Visual Timeline Nodes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {timelines.map((tl, idx) => {
          const isPrime = idx === 0;
          return (
            <div
              key={tl.id}
              className={`p-4 rounded-xl border transition-all ${
                isPrime
                  ? "bg-cyan-950/20 border-cyan-500/40 shadow-lg shadow-cyan-500/10"
                  : "bg-white/5 border-white/10 hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                    isPrime
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                      : "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                  }`}
                >
                  {isPrime ? "Canonical Prime" : "Branch Reality"}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  Entropy: {tl.entropy_score.toFixed(2)}
                </span>
              </div>

              <h4 className="font-bold text-sm text-slate-100">{tl.timeline_title}</h4>

              {tl.branch_events && tl.branch_events.length > 0 && (
                <div className="mt-3 pt-2 border-t border-white/5 space-y-1">
                  <div className="text-[10px] text-pink-400 font-mono">
                    Divergence Point: Panel #{tl.branch_events[0].branch_point_panel}
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 italic">
                    &ldquo;{tl.branch_events[0].divergence_reason}&rdquo;
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Branch New Timeline Form */}
      <form onSubmit={handleBranch} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-4">
        <div className="text-xs font-semibold text-slate-200">
          Fork Alternate Narrative Reality (Temporal Divergence)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Branch Panel #</label>
            <input
              type="number"
              min="1"
              max="100"
              value={branchPanel}
              onChange={(e) => setBranchPanel(parseInt(e.target.value, 10))}
              className="w-full rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] text-slate-400 block mb-1">Divergence Decision / What-If Event</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Ren unseals the ancient dark mecha core instead of running"
                value={divergenceReason}
                onChange={(e) => setDivergenceReason(e.target.value)}
                className="flex-1 rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={isBranching || !divergenceReason.trim()}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 text-white text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-40"
              >
                {isBranching ? "Calculating..." : "Branch Reality"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
