"use client"

import { useState, useTransition } from "react"
import { type CommunityPoll, SEED_POLLS } from "@/core/clients/polls"
import { votePollAction, createPollAction } from "@/app/actions/polls"

interface PollWidgetProps {
  initialPolls?: CommunityPoll[]
}

export default function PollWidget({ initialPolls = SEED_POLLS }: PollWidgetProps) {
  const [polls, setProjects] = useState<CommunityPoll[]>(initialPolls)
  const [activePollIndex, setActivePollIndex] = useState(0)
  const [isPending, startTransition] = useTransition()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Create Poll Modal State
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [option1, setOption1] = useState("")
  const [option2, setOption2] = useState("")
  const [option3, setOption3] = useState("")
  const [option4, setOption4] = useState("")

  const activePoll = polls[activePollIndex] || polls[0]

  const handleVote = (optionIdx: number) => {
    if (!activePoll) return
    setErrorMessage(null)

    startTransition(async () => {
      const res = await votePollAction(activePoll.id, optionIdx)
      if (res.success && res.poll) {
        setProjects((prev) =>
          prev.map((p) => (p.id === res.poll!.id ? res.poll! : p))
        )
      } else {
        setErrorMessage(res.error || "Failed to register vote.")
      }
    })
  }

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)
    const options = [option1, option2, option3, option4].map((s) => s.trim()).filter(Boolean)

    if (!newTitle.trim() || options.length < 2) {
      setErrorMessage("Please provide a question and at least 2 options.")
      return
    }

    const res = await createPollAction(newTitle, options)
    if (res.success && res.poll) {
      setProjects((prev) => [res.poll!, ...prev])
      setActivePollIndex(0)
      setShowCreateModal(false)
      setNewTitle("")
      setOption1("")
      setOption2("")
      setOption3("")
      setOption4("")
    } else {
      setErrorMessage(res.error || "Failed to create poll.")
    }
  }

  if (!activePoll) return null

  const hasVoted = activePoll.user_voted_option !== null && activePoll.user_voted_option !== undefined
  const totalVotes = Math.max(1, activePoll.total_votes)

  return (
    <div className="rounded-2xl border border-line bg-panel2/40 p-6 backdrop-blur-md relative overflow-hidden shadow-lg">
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-pink/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-pink animate-ping" />
          <span className="text-xs font-mono uppercase tracking-wider text-pink font-semibold">
            Live Community Poll
          </span>
          <span className="text-xs text-ink-faint">|</span>
          <span className="text-xs font-mono text-ink-dim">
            {activePoll.total_votes.toLocaleString()} votes
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="text-xs text-pink hover:text-pink-light font-medium flex items-center gap-1 transition-colors"
          >
            <span>+ New Poll</span>
          </button>
        </div>
      </div>

      {/* Poll Question */}
      <h3 className="text-base sm:text-lg font-bold text-ink mb-5 leading-snug">
        {activePoll.title}
      </h3>

      {/* Options List */}
      <div className="space-y-3">
        {activePoll.options.map((opt, idx) => {
          const isSelected = activePoll.user_voted_option === idx
          const percentage = activePoll.total_votes > 0
            ? Math.round((opt.votes_count / totalVotes) * 100)
            : 0

          return (
            <button
              key={idx}
              type="button"
              disabled={isPending}
              onClick={() => handleVote(idx)}
              className={`w-full relative overflow-hidden rounded-xl border p-3.5 text-left transition-all duration-200 group ${
                isSelected
                  ? "border-pink bg-pink/15 shadow-pink-glow"
                  : "border-line/70 bg-void/50 hover:border-pink/40 hover:bg-void/80"
              }`}
            >
              {/* Progress bar background */}
              {hasVoted && (
                <div
                  className={`absolute top-0 bottom-0 left-0 transition-all duration-500 rounded-l-xl ${
                    isSelected ? "bg-pink/25" : "bg-panel2/60"
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              )}

              {/* Option label & percentage */}
              <div className="relative z-10 flex items-center justify-between gap-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 text-[10px] ${
                      isSelected
                        ? "border-pink bg-pink text-white"
                        : "border-line/80 group-hover:border-pink"
                    }`}
                  >
                    {isSelected ? "✓" : ""}
                  </div>
                  <span className={`truncate font-medium ${isSelected ? "text-white font-bold" : "text-ink"}`}>
                    {opt.text}
                  </span>
                </div>

                {hasVoted && (
                  <div className="shrink-0 flex items-center gap-2 font-mono text-xs">
                    <span className="text-ink-faint">({opt.votes_count})</span>
                    <span className={`font-bold ${isSelected ? "text-pink" : "text-ink-dim"}`}>
                      {percentage}%
                    </span>
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Footer message / Poll Switcher */}
      <div className="mt-5 pt-4 border-t border-line/60 flex flex-wrap items-center justify-between gap-3 text-xs text-ink-faint">
        <div className="flex items-center gap-2">
          <span>Other polls:</span>
          {polls.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActivePollIndex(idx)
                setErrorMessage(null)
              }}
              className={`w-6 h-6 rounded-md text-[10px] font-bold font-mono transition-colors ${
                activePollIndex === idx
                  ? "bg-pink text-white"
                  : "bg-void border border-line text-ink-dim hover:text-ink"
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>

        {errorMessage && (
          <span className="text-pink text-xs font-mono">{errorMessage}</span>
        )}
      </div>

      {/* Create Poll Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-line bg-void p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="text-lg font-bold text-ink">Create Community Poll</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-ink-dim hover:text-ink text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePoll} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Question</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Which fight had the best animation?"
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Option 1</label>
                <input
                  type="text"
                  required
                  value={option1}
                  onChange={(e) => setOption1(e.target.value)}
                  placeholder="Option 1"
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Option 2</label>
                <input
                  type="text"
                  required
                  value={option2}
                  onChange={(e) => setOption2(e.target.value)}
                  placeholder="Option 2"
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Option 3 (Optional)</label>
                <input
                  type="text"
                  value={option3}
                  onChange={(e) => setOption3(e.target.value)}
                  placeholder="Option 3"
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Option 4 (Optional)</label>
                <input
                  type="text"
                  value={option4}
                  onChange={(e) => setOption4(e.target.value)}
                  placeholder="Option 4"
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-line flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg border border-line text-ink-dim hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-pink text-white font-semibold hover:bg-pink-dark shadow-pink-glow"
                >
                  Launch Poll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
