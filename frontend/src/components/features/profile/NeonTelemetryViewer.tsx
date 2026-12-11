"use client"

import React, { useState } from "react"
import {
  UserPageView,
  UserContentConsumption,
  ContentConsumptionType,
} from "@/core/clients/neon-auth"
import { recordContentConsumptionAction } from "@/app/actions/neon-auth"

interface NeonTelemetryViewerProps {
  totalViewingSeconds: number
  recentPageViews: UserPageView[]
  consumptionHistory: UserContentConsumption[]
}

export function NeonTelemetryViewer({
  totalViewingSeconds: initialSeconds,
  recentPageViews: initialViews,
  consumptionHistory: initialConsumption,
}: NeonTelemetryViewerProps) {
  const [totalSeconds, setTotalSeconds] = useState(initialSeconds)
  const [pageViews] = useState<UserPageView[]>(initialViews)
  const [consumptionList, setConsumptionList] =
    useState<UserContentConsumption[]>(initialConsumption)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingStatus, setRecordingStatus] = useState<string | null>(null)

  const formatDuration = (secs: number) => {
    if (secs < 60) return `${secs}s`
    const mins = Math.floor(secs / 60)
    const remSecs = secs % 60
    if (mins < 60) return `${mins}m ${remSecs}s`
    const hours = Math.floor(mins / 60)
    const remMins = mins % 60
    return `${hours}h ${remMins}m ${remSecs}s`
  }

  const getTypeBadge = (type: ContentConsumptionType) => {
    switch (type) {
      case "ANIME":
        return { label: "ANIME", color: "bg-pink/20 text-pink border-pink/30" }
      case "MANGA":
        return { label: "MANGA", color: "bg-cyan/20 text-cyan border-cyan/30" }
      case "SPATIAL_WORLD":
        return {
          label: "SPATIAL 3D",
          color: "bg-amber-400/20 text-amber-400 border-amber-400/30",
        }
      case "STUDIO_PROJECT":
        return {
          label: "STUDIO",
          color: "bg-purple-400/20 text-purple-400 border-purple-400/30",
        }
      default:
        return { label: type, color: "bg-ink-faint/20 text-ink-dim border-line" }
    }
  }

  // Quick simulate consumption button to demonstrate telemetry tracking
  const handleSimulateConsumption = async (type: ContentConsumptionType) => {
    setIsRecording(true)
    setRecordingStatus(null)

    const samples: Record<ContentConsumptionType, any> = {
      ANIME: {
        content_id: "mal-5114",
        content_title: "Fullmetal Alchemist: Brotherhood",
        episode_or_chapter_number: 14,
        progress_seconds: 1420,
        total_duration_seconds: 1440,
        is_completed: true,
        metadata: { quality: "4K-HDR", audio: "Japanese", subtitles: "English" },
      },
      MANGA: {
        content_id: "manga-chainsaw-man",
        content_title: "Chainsaw Man: Part 2",
        episode_or_chapter_number: 112,
        progress_seconds: 360,
        total_duration_seconds: 360,
        is_completed: true,
        metadata: { pages_read: 22, reader_mode: "webtoon" },
      },
      SPATIAL_WORLD: {
        content_id: "world-cyber-neo-tokyo",
        content_title: "Cyber Neo-Tokyo Metaverse Hub",
        episode_or_chapter_number: 1,
        progress_seconds: 640,
        total_duration_seconds: 900,
        is_completed: false,
        metadata: { fps: 60, vr_mode: false, avatar: "CyberNinja" },
      },
      STUDIO_PROJECT: {
        content_id: "proj-animotion-pilot",
        content_title: "AniMotion AI Keyframe Synthesis Pilot",
        episode_or_chapter_number: 1,
        progress_seconds: 180,
        total_duration_seconds: 300,
        is_completed: true,
        metadata: { layers_rendered: 8, resolution: "3840x2160" },
      },
    }

    const payload = {
      content_type: type,
      ...samples[type],
    }

    try {
      const res = await recordContentConsumptionAction(payload)
      if (res.success && res.consumption) {
        setConsumptionList((prev) => [res.consumption!, ...prev])
        setRecordingStatus(
          `Logged consumption for "${payload.content_title}" to Neon PostgreSQL!`
        )
      } else {
        setRecordingStatus(res.error || "Failed to log consumption.")
      }
    } catch {
      setRecordingStatus("Error logging consumption to Neon.")
    } finally {
      setIsRecording(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Telemetry Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-cyan/30 bg-panel/90 p-5 shadow-lg relative overflow-hidden">
          <div className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-cyan/10 blur-2xl pointer-events-none" />
          <p className="font-mono text-xs text-cyan uppercase tracking-wider font-semibold">
            ⏱️ Neon Live Viewing Time
          </p>
          <p className="font-display text-3xl sm:text-4xl text-ink mt-2">
            {formatDuration(totalSeconds)}
          </p>
          <p className="mt-1 text-xs text-ink-dim">
            Accrued across active pages with background tab throttling
          </p>
        </div>

        <div className="rounded-2xl border border-pink/30 bg-panel/90 p-5 shadow-lg relative overflow-hidden">
          <div className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-pink/10 blur-2xl pointer-events-none" />
          <p className="font-mono text-xs text-pink uppercase tracking-wider font-semibold">
            📊 Recorded Page Visits
          </p>
          <p className="font-display text-3xl sm:text-4xl text-ink mt-2">
            {pageViews.length}
          </p>
          <p className="mt-1 text-xs text-ink-dim">
            Telemetry sessions stored in Neon <code className="text-pink">user_page_views</code>
          </p>
        </div>

        <div className="rounded-2xl border border-amber-400/30 bg-panel/90 p-5 shadow-lg relative overflow-hidden">
          <div className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />
          <p className="font-mono text-xs text-amber-400 uppercase tracking-wider font-semibold">
            🎬 Consumed Content Items
          </p>
          <p className="font-display text-3xl sm:text-4xl text-ink mt-2">
            {consumptionList.length}
          </p>
          <p className="mt-1 text-xs text-ink-dim">
            Anime, Manga, Spatial Metaverse & Studio activities
          </p>
        </div>
      </div>

      {/* Content Consumption Telemetry Section */}
      <div className="rounded-3xl border border-line bg-panel p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl text-ink">
              Content Consumption Telemetry
            </h2>
            <p className="text-xs text-ink-dim mt-1">
              Tracks media titles, episode/chapter numbers, playback progress, and completion states in Neon PostgreSQL.
            </p>
          </div>

          {/* Quick telemetry testing actions */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-ink-faint mr-1">
              Simulate Telemetry:
            </span>
            <button
              type="button"
              disabled={isRecording}
              onClick={() => handleSimulateConsumption("ANIME")}
              className="px-2.5 py-1 text-xs font-mono rounded-lg bg-pink/10 hover:bg-pink/20 text-pink border border-pink/30 transition-colors"
            >
              + Anime Ep
            </button>
            <button
              type="button"
              disabled={isRecording}
              onClick={() => handleSimulateConsumption("MANGA")}
              className="px-2.5 py-1 text-xs font-mono rounded-lg bg-cyan/10 hover:bg-cyan/20 text-cyan border border-cyan/30 transition-colors"
            >
              + Manga Ch
            </button>
            <button
              type="button"
              disabled={isRecording}
              onClick={() => handleSimulateConsumption("SPATIAL_WORLD")}
              className="px-2.5 py-1 text-xs font-mono rounded-lg bg-amber-400/10 hover:bg-amber-400/20 text-amber-400 border border-amber-400/30 transition-colors"
            >
              + Spatial 3D
            </button>
          </div>
        </div>

        {recordingStatus && (
          <div className="mb-4 p-3 rounded-xl bg-cyan/10 border border-cyan/30 text-xs font-mono text-cyan">
            {recordingStatus}
          </div>
        )}

        {consumptionList.length > 0 ? (
          <div className="divide-y divide-line/60">
            {consumptionList.map((item) => {
              const badge = getTypeBadge(item.content_type)
              const percent =
                item.total_duration_seconds && item.progress_seconds
                  ? Math.min(
                      100,
                      Math.round(
                        (item.progress_seconds / item.total_duration_seconds) * 100
                      )
                    )
                  : item.is_completed
                  ? 100
                  : 0

              return (
                <div
                  key={item.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-panel2/30 px-3 rounded-xl transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${badge.color}`}
                      >
                        {badge.label}
                      </span>
                      <h3 className="font-semibold text-sm text-ink">
                        {item.content_title}
                      </h3>
                      {item.episode_or_chapter_number && (
                        <span className="text-xs font-mono text-ink-dim">
                          #{item.episode_or_chapter_number}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-xs text-ink-dim">
                      <span>
                        Progress:{" "}
                        <strong className="text-ink">
                          {formatDuration(item.progress_seconds || 0)}
                        </strong>{" "}
                        / {formatDuration(item.total_duration_seconds || 0)}
                      </span>
                      <span>•</span>
                      <span>
                        Logged:{" "}
                        {new Date(
                          item.consumed_at || Date.now()
                        ).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {/* Mini progress bar */}
                    <div className="w-48 h-1.5 rounded-full bg-line/60 overflow-hidden mt-1.5">
                      <div
                        className="h-full bg-gradient-to-r from-cyan to-pink"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    {item.is_completed ? (
                      <span className="px-2.5 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        ✓ Completed
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-xs font-mono text-amber-400 bg-amber-400/10 border border-amber-400/30">
                        In Progress ({percent}%)
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-line/60 rounded-2xl">
            <p className="text-sm text-ink-dim">No content consumption recorded yet.</p>
            <p className="text-xs text-ink-faint mt-1">
              Start streaming an anime episode, reading a manga chapter, or entering the 3D Spatial Metaverse!
            </p>
          </div>
        )}
      </div>

      {/* Page Views Telemetry Section */}
      <div className="rounded-3xl border border-line bg-panel p-6 sm:p-8 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-xl text-ink">
              Recent Page Viewing Durations
            </h2>
            <p className="text-xs text-ink-dim mt-0.5">
              Live records from <code className="text-cyan">public.user_page_views</code>
            </p>
          </div>
          <span className="text-xs font-mono text-cyan bg-cyan/10 px-2.5 py-1 rounded-lg border border-cyan/20">
            Real-time Telemetry
          </span>
        </div>

        {pageViews.length > 0 ? (
          <div className="divide-y divide-line/60">
            {pageViews.slice(0, 8).map((pv) => (
              <div
                key={pv.id}
                className="py-2.5 flex items-center justify-between gap-4 text-xs hover:bg-panel2/30 px-2 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-2 truncate">
                  <span className="text-cyan font-mono">📍</span>
                  <span className="font-mono text-ink truncate">{pv.page_url}</span>
                  {pv.page_title && (
                    <span className="text-ink-dim truncate hidden md:inline">
                      ({pv.page_title})
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono font-semibold text-pink">
                    {formatDuration(pv.view_duration_seconds)}
                  </span>
                  <span className="text-ink-faint font-mono text-[11px]">
                    {new Date(pv.started_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-ink-dim py-4">No page views recorded yet.</p>
        )}
      </div>
    </div>
  )
}
