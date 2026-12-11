"use client";

import { useState } from "react";
import type { CoopBranchingNode } from "@/core/clients/creator-coop";
import type { ShowrunnerSession } from "@/core/clients/showrunner";

interface BranchingStoryGraphProps {
  mangaId: string;
  canonChapters?: number;
  initialBranches?: CoopBranchingNode[];
  initialShowrunnerSessions?: ShowrunnerSession[];
  onForkBranch?: (chapter: number, branchName: string) => Promise<void>;
  onApproveSession?: (sessionId: string) => Promise<void>;
}

export default function BranchingStoryGraph({
  mangaId,
  canonChapters = 5,
  initialBranches = [],
  initialShowrunnerSessions = [],
  onForkBranch,
  onApproveSession,
}: BranchingStoryGraphProps) {
  const [selectedNode, setSelectedNode] = useState<number | string>(1);
  const [branches, setBranches] = useState<CoopBranchingNode[]>(initialBranches);
  const [sessions, setSessions] = useState<ShowrunnerSession[]>(
    initialShowrunnerSessions
  );
  const [forkModalOpen, setForkModalOpen] = useState(false);
  const [forkChapter, setForkChapter] = useState(1);
  const [newBranchName, setNewBranchName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canonList = Array.from({ length: canonChapters }, (_, i) => i + 1);

  async function handleCreateFork(e: React.FormEvent) {
    e.preventDefault();
    if (!newBranchName.trim()) return;

    setIsSubmitting(true);
    try {
      if (onForkBranch) {
        await onForkBranch(forkChapter, newBranchName.trim());
      }
      const newBranch: CoopBranchingNode = {
        id: `branch-${Date.now()}`,
        parent_manga_id: mangaId,
        forked_by_user_id: "usr-current",
        branch_name: newBranchName.trim(),
        fork_chapter: forkChapter,
        votes: 1,
        author_name: "You",
        created_at: new Date().toISOString(),
      };
      setBranches((prev) => [newBranch, ...prev]);
      setNewBranchName("");
      setForkModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleApprove(sessionId: string) {
    if (onApproveSession) {
      await onApproveSession(sessionId);
    }
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId ? { ...s, approved_by_author: true } : s
      )
    );
  }

  return (
    <div className="relative rounded-3xl border border-line bg-panel/60 p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
      {/* Background Neon Grid Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,46,144,0.12),transparent_60%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(0,240,255,0.08),transparent_60%)] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-3 w-3 rounded-full bg-pink animate-pulse" />
            <h3 className="font-display text-xl font-bold tracking-wide text-ink">
              Decentralized Narrative Branching Graph
            </h3>
          </div>
          <p className="mt-1 text-xs text-ink-dim font-mono">
            AniCoop Studio • Smart Forking & Autonomous AI Showrunner Consensus
          </p>
        </div>

        <button
          onClick={() => {
            setForkChapter(typeof selectedNode === "number" ? selectedNode : 1);
            setForkModalOpen(true);
          }}
          className="btn-primary flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow-pink-glow transition-transform active:scale-95"
        >
          <span>✦</span> Fork Selected Chapter
        </button>
      </div>

      {/* Visual Branching Tree Flow */}
      <div className="relative z-10 mt-8 overflow-x-auto pb-6">
        <div className="min-w-[700px] flex flex-col gap-8">
          {/* Main Canon Spine */}
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-cyan font-bold block mb-3">
              Canon Storyline Lineage (Official)
            </span>
            <div className="flex items-center gap-6 relative">
              <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-gradient-to-r from-pink/50 via-cyan/50 to-pink/50 -translate-y-1/2 z-0" />
              {canonList.map((ch) => {
                const isSelected = selectedNode === ch;
                const chapterBranches = branches.filter(
                  (b) => (b.fork_chapter || 1) === ch
                );

                return (
                  <div key={ch} className="relative z-10 flex flex-col items-center">
                    <button
                      onClick={() => setSelectedNode(ch)}
                      className={`group flex h-14 w-14 flex-col items-center justify-center rounded-2xl border transition-all duration-200 ${
                        isSelected
                          ? "border-pink bg-pink/20 text-white shadow-pink-glow scale-110"
                          : "border-line bg-void/90 text-ink-dim hover:border-cyan hover:text-cyan hover:scale-105"
                      }`}
                    >
                      <span className="text-[10px] font-mono">CH</span>
                      <span className="font-display font-black text-base">{ch}</span>
                    </button>

                    {chapterBranches.length > 0 && (
                      <span className="mt-2 text-[9px] font-mono font-bold text-cyan bg-cyan/10 px-2 py-0.5 rounded-full border border-cyan/30">
                        {chapterBranches.length} {chapterBranches.length === 1 ? "Fork" : "Forks"}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Showrunner Sessions Row */}
          {sessions.length > 0 && (
            <div className="rounded-2xl border border-pink/30 bg-pink/5 p-4">
              <span className="font-mono text-[10px] uppercase tracking-widest text-pink font-bold block mb-3">
                AniShowrunner AI • Dynamic Plot Proposals
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sessions.map((sess) => (
                  <div
                    key={sess.id}
                    className="flex flex-col justify-between rounded-xl border border-line bg-void/80 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="rounded-md bg-pink/20 px-2 py-0.5 font-mono text-[10px] font-bold text-pink">
                          {sess.script_revisions?.recommendation || "AI_BRANCH"}
                        </span>
                        <span className="font-mono text-[10px] text-ink-faint">
                          Sentiment: {sess.script_revisions?.avg_sentiment || "3.8"}/5.0
                        </span>
                      </div>
                      <h4 className="font-display text-sm font-bold text-white mb-1">
                        {sess.proposed_branch_title}
                      </h4>
                      <p className="text-xs text-ink-dim line-clamp-2">
                        {sess.script_revisions?.narrative_notes ||
                          `Audience demands character arc for ${sess.script_revisions?.top_character || "Hero"}`}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-line/50 pt-3">
                      <span className="text-[10px] font-mono text-ink-faint">
                        {sess.approved_by_author ? "Approved by Author ✓" : "Pending Author Review"}
                      </span>
                      {!sess.approved_by_author && (
                        <button
                          onClick={() => handleApprove(sess.id)}
                          className="rounded-lg bg-pink px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-pink-glow hover:brightness-110"
                        >
                          Approve Branch
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Community Forks List */}
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-ink-dim font-bold block mb-3">
              Community Alternate Storyline Forks ({branches.length})
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {branches.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-line bg-void/70 p-3 hover:border-cyan/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[9px] font-bold text-cyan bg-cyan/10 px-1.5 py-0.5 rounded border border-cyan/20">
                      Forked from CH {b.fork_chapter || 1}
                    </span>
                    <span className="font-mono text-[9px] text-ink-faint">
                      ▲ {b.votes || 1} votes
                    </span>
                  </div>
                  <h5 className="font-display text-xs font-bold text-ink">
                    {b.branch_name}
                  </h5>
                  <p className="text-[10px] font-mono text-ink-dim mt-1">
                    By: {b.author_name || "Community Co-Op Member"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Fork Branch Modal */}
      {forkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-pink/40 bg-panel p-6 shadow-2xl animate-fade-in">
            <h3 className="font-display text-lg font-bold text-white mb-2">
              Fork Alternate Storyline
            </h3>
            <p className="text-xs text-ink-dim mb-4">
              Branch off from <strong className="text-pink">Chapter {forkChapter}</strong>. Your community branch will be registered on the Co-Op mesh for reader voting and automated royalty distribution.
            </p>

            <form onSubmit={handleCreateFork} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-ink-dim mb-1">
                  Branch Name / Title
                </label>
                <input
                  type="text"
                  required
                  value={newBranchName}
                  onChange={(e) => setNewBranchName(e.target.value)}
                  placeholder="e.g., Underground Cyber Tournament Arc"
                  className="w-full rounded-xl border border-line bg-void px-4 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-ink-dim mb-1">
                  Fork from Chapter
                </label>
                <select
                  value={forkChapter}
                  onChange={(e) => setForkChapter(Number(e.target.value))}
                  className="w-full rounded-xl border border-line bg-void px-4 py-2.5 text-sm text-ink focus:border-pink focus:outline-none"
                >
                  {canonList.map((ch) => (
                    <option key={ch} value={ch}>
                      Chapter {ch}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-line">
                <button
                  type="button"
                  onClick={() => setForkModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-ink-dim hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-white shadow-pink-glow disabled:opacity-50"
                >
                  {isSubmitting ? "Forking..." : "Create Branch Node"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
