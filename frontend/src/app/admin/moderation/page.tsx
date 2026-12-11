"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  type ModerationLog,
  type ModerationAction,
  type ModerationContentType,
  SEED_MODERATION_LOGS,
} from "@/core/clients/moderation"
import {
  fetchModerationLogsAction,
  resolveModerationAppealAction,
  scanContentAction,
  fetchUserReputationAction,
} from "@/app/actions/moderation"
import { type MultiModalSafetyReport } from "@/features/ai-companion/aniguard-agent"

export default function AdminModerationPage() {
  const [logs, setLogs] = useState<ModerationLog[]>(SEED_MODERATION_LOGS)
  const [reputationScore, setReputationScore] = useState<number>(98)
  const [testContentType, setTestContentType] = useState<ModerationContentType>("COMMENT")
  const [testPayload, setTestPayload] = useState<string>("")
  const [isSpoilerFlagged, setIsSpoilerFlagged] = useState<boolean>(false)
  const [scanResult, setScanResult] = useState<MultiModalSafetyReport | null>(null)
  const [isScanning, setIsScanning] = useState<boolean>(false)
  const [filterAction, setFilterAction] = useState<string>("ALL")

  useEffect(() => {
    async function loadData() {
      const logsRes = await fetchModerationLogsAction(30)
      if (logsRes.success && logsRes.logs.length > 0) {
        setLogs(logsRes.logs)
      }

      const repRes = await fetchUserReputationAction()
      if (repRes.success) {
        setReputationScore(repRes.reputationScore)
      }
    }
    loadData()
  }, [])

  async function handleResolve(logId: string, action: ModerationAction) {
    const res = await resolveModerationAppealAction(logId, action)
    if (res.success && res.log) {
      setLogs((prev) => prev.map((l) => (l.id === logId ? res.log! : l)))
    }
  }

  async function handleTestScan(e: React.FormEvent) {
    e.preventDefault()
    if (!testPayload.trim()) return

    setIsScanning(true)
    const res = await scanContentAction(
      `test-${Date.now()}`,
      testContentType,
      testPayload,
      isSpoilerFlagged
    )
    setIsScanning(false)

    if (res.success && res.report) {
      setScanResult(res.report)
      // Refresh logs
      const updatedLogs = await fetchModerationLogsAction(30)
      if (updatedLogs.success) {
        setLogs(updatedLogs.logs)
      }
    }
  }

  const filteredLogs = logs.filter((log) => {
    if (filterAction === "ALL") return true
    return log.action_taken === filterAction
  })

  return (
    <div className="min-h-screen bg-void text-ink pb-16">
      {/* Top Header */}
      <div className="border-b border-line bg-panel/70 backdrop-blur-md px-4 py-3 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="text-xs font-mono text-ink-dim hover:text-cyan transition-colors"
            >
              ← Admin Dashboard
            </Link>
            <span className="text-ink-faint">/</span>
            <h1 className="text-lg font-display uppercase tracking-wider text-ink flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-pink animate-pulse" />
              AniGuard AI — Autonomous Moderation Suite
            </h1>
            <span className="rounded-full bg-pink/10 border border-pink/30 px-2 py-0.5 text-[10px] font-mono text-pink font-bold">
              V14 Multi-Modal Safety
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="rounded-xl border border-line bg-void px-3 py-1 text-ink-dim">
              Community Health:{" "}
              <strong className="text-cyan font-bold">{reputationScore}/100</strong>
            </div>
            <div className="rounded-xl border border-line bg-void px-3 py-1 text-ink-dim">
              Sub-Agents:{" "}
              <strong className="text-pink font-bold">3 Active (NLP + Vision + Reputation)</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Interactive AniGuard AI Live Scanner Testbed */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-line bg-panel/90 p-5 shadow-xl">
              <h2 className="text-sm font-display uppercase tracking-wider text-ink mb-1 flex items-center gap-2">
                <span>🛡️</span>
                <span>AniGuard Multi-Modal Scanner</span>
              </h2>
              <p className="text-xs text-ink-dim font-mono mb-4">
                Test toxicity, hate speech, and unflagged spoiler detection pipelines.
              </p>

              <form onSubmit={handleTestScan} className="space-y-3">
                <div>
                  <label className="block text-xs font-mono text-ink-dim mb-1">Content Type</label>
                  <select
                    value={testContentType}
                    onChange={(e) => setTestContentType(e.target.value as ModerationContentType)}
                    className="w-full rounded-xl border border-line bg-void px-3 py-2 text-xs font-mono text-ink focus:border-cyan focus:outline-none"
                  >
                    <option value="COMMENT">Comment</option>
                    <option value="REVIEW">Review</option>
                    <option value="GUILD_MESSAGE">Guild Chat Message</option>
                    <option value="MANGA_PANEL">Manga Panel Prompt</option>
                    <option value="VIDEO_FRAME">Video Frame Metadata</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-ink-dim mb-1">
                    Content Text / Prompt
                  </label>
                  <textarea
                    rows={4}
                    value={testPayload}
                    onChange={(e) => setTestPayload(e.target.value)}
                    placeholder="Enter message text, spoiler sentence, or visual description..."
                    className="w-full rounded-xl border border-line bg-void p-3 text-xs font-mono text-ink focus:border-cyan focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="spoilerTag"
                    checked={isSpoilerFlagged}
                    onChange={(e) => setIsSpoilerFlagged(e.target.checked)}
                    className="rounded border-line text-cyan focus:ring-0"
                  />
                  <label htmlFor="spoilerTag" className="text-xs font-mono text-ink-dim">
                    User marked as [SPOILER]
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isScanning || !testPayload.trim()}
                  className="w-full rounded-xl border border-pink bg-pink px-4 py-2 text-xs font-mono font-bold text-white shadow-lg shadow-pink/20 hover:bg-pink/90 disabled:opacity-50 transition-all"
                >
                  {isScanning ? "Scanning with Multi-Agent Swarm..." : "Run AniGuard AI Scan"}
                </button>
              </form>

              {/* Scan Results Panel */}
              {scanResult && (
                <div className="mt-4 rounded-xl border border-line bg-void/80 p-3 space-y-2 text-xs font-mono animate-fade-in">
                  <div className="flex items-center justify-between border-b border-line pb-1.5">
                    <span className="text-ink-dim">Result Action:</span>
                    <span
                      className={`font-bold ${
                        scanResult.actionTaken === "APPROVED"
                          ? "text-cyan"
                          : scanResult.actionTaken === "BLOCKED"
                          ? "text-pink"
                          : "text-amber"
                      }`}
                    >
                      {scanResult.actionTaken}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-ink-dim">Toxicity Score:</span>
                    <span className="font-bold text-ink">
                      {Math.round(scanResult.overallScore * 100)}%
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-ink-dim">Spoiler Status:</span>
                    <span className="font-bold text-ink">
                      {scanResult.agentInsights.spoilerStatus}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-ink-dim">Reputation Delta:</span>
                    <span
                      className={`font-bold ${
                        scanResult.reputationImpact < 0 ? "text-pink" : "text-cyan"
                      }`}
                    >
                      {scanResult.reputationImpact > 0 ? "+" : ""}
                      {scanResult.reputationImpact}
                    </span>
                  </div>

                  <p className="text-[11px] text-ink-dim pt-1 border-t border-line leading-relaxed">
                    {scanResult.agentInsights.summaryRationale}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Live Moderation Logs & Appeal Resolver */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-line bg-panel/90 p-5 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="text-sm font-display uppercase tracking-wider text-ink">
                  Live Moderation Queue & Audit Log
                </h2>

                <div className="flex items-center gap-1.5 text-xs font-mono">
                  {["ALL", "AUTO_FLAGGED", "BLOCKED", "WARNED", "APPROVED"].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setFilterAction(filter)}
                      className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all ${
                        filterAction === filter
                          ? "border-cyan bg-cyan/15 text-cyan"
                          : "border-line bg-void text-ink-dim hover:border-line-bright"
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Logs List */}
              <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
                {filteredLogs.length === 0 ? (
                  <div className="text-center py-12 text-xs font-mono text-ink-dim">
                    No moderation logs found for filter: {filterAction}
                  </div>
                ) : (
                  filteredLogs.map((log) => {
                    const actionBadgeColor =
                      log.action_taken === "APPROVED"
                        ? "border-cyan/30 bg-cyan/10 text-cyan"
                        : log.action_taken === "BLOCKED"
                        ? "border-pink/30 bg-pink/10 text-pink"
                        : "border-amber/30 bg-amber/10 text-amber"

                    return (
                      <div
                        key={log.id}
                        className="p-4 rounded-xl border border-line bg-void/60 hover:border-line-bright transition-all space-y-2 text-xs font-mono"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded bg-panel px-2 py-0.5 text-[10px] text-ink-dim border border-line">
                              {log.content_type}
                            </span>
                            <span className="text-ink-dim text-[11px]">
                              Target: {log.target_id}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${actionBadgeColor}`}
                            >
                              {log.action_taken}
                            </span>
                            <span className="text-[10px] text-ink-faint">
                              {new Date(log.created_at).toLocaleTimeString()}
                            </span>
                          </div>
                        </div>

                        <p className="text-ink text-xs leading-relaxed">{log.reason}</p>

                        <div className="flex flex-wrap items-center justify-between pt-2 border-t border-line/60 gap-2">
                          <span className="text-[11px] text-ink-dim">
                            Toxicity Confidence:{" "}
                            <strong className="text-ink">
                              {Math.round(log.toxicity_score * 100)}%
                            </strong>
                          </span>

                          <div className="flex items-center gap-1.5">
                            {log.action_taken !== "APPROVED" && (
                              <button
                                onClick={() => handleResolve(log.id, "APPROVED")}
                                className="px-2 py-1 rounded bg-cyan/10 border border-cyan/30 text-cyan hover:bg-cyan/20 text-[10px] font-bold"
                              >
                                Approve Appeal
                              </button>
                            )}
                            {log.action_taken !== "BLOCKED" && (
                              <button
                                onClick={() => handleResolve(log.id, "BLOCKED")}
                                className="px-2 py-1 rounded bg-pink/10 border border-pink/30 text-pink hover:bg-pink/20 text-[10px] font-bold"
                              >
                                Block Content
                              </button>
                            )}
                            {log.action_taken !== "WARNED" && (
                              <button
                                onClick={() => handleResolve(log.id, "WARNED")}
                                className="px-2 py-1 rounded bg-amber/10 border border-amber/30 text-amber hover:bg-amber/20 text-[10px] font-bold"
                              >
                                Issue Warning
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
