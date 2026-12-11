"use client";

import React, { useState } from "react";
import { UniversalMediaFormat, UniversalMediaOutput } from "@/core/clients/universal-transcoder";

interface UniversalMediaDashboardProps {
  projectId?: string;
  initialOutputs?: UniversalMediaOutput[];
}

export function UniversalMediaDashboard({
  projectId = "proj-manga-singularity",
  initialOutputs = [
    {
      id: "out-1",
      project_id: "proj-manga-singularity",
      format_type: "MANGA_PDF",
      asset_url: "https://cdn.aniverse.io/outputs/proj-manga-singularity/manga_pdf.bin",
    },
    {
      id: "out-2",
      project_id: "proj-manga-singularity",
      format_type: "VERTICAL_VIDEO_9_16",
      asset_url: "https://cdn.aniverse.io/outputs/proj-manga-singularity/vertical_video_9_16.bin",
    },
    {
      id: "out-3",
      project_id: "proj-manga-singularity",
      format_type: "WEBXR_HOLODECK",
      asset_url: "https://cdn.aniverse.io/outputs/proj-manga-singularity/webxr_holodeck.bin",
    },
    {
      id: "out-4",
      project_id: "proj-manga-singularity",
      format_type: "AUDIO_LIGHT_NOVEL",
      asset_url: "https://cdn.aniverse.io/outputs/proj-manga-singularity/audio_light_novel.bin",
    },
  ],
}: UniversalMediaDashboardProps) {
  const [outputs, setOutputs] = useState<UniversalMediaOutput[]>(initialOutputs);
  const [isTranscoding, setIsTranscoding] = useState<boolean>(false);

  const handleTranscode = async () => {
    setIsTranscoding(true);
    try {
      const res = await fetch("/api/transcode/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          targetFormats: ["MANGA_PDF", "VERTICAL_VIDEO_9_16", "WEBXR_HOLODECK", "AUDIO_LIGHT_NOVEL"],
        }),
      });
      const json = await res.json();
      if (json.outputs && json.outputs.length > 0) {
        setOutputs(json.outputs);
      }
    } catch (err) {
      console.error("Transcode failed", err);
    } finally {
      setIsTranscoding(false);
    }
  };

  const getFormatBadge = (fmt: UniversalMediaFormat) => {
    switch (fmt) {
      case "MANGA_PDF":
        return { label: "2D Serialized Strip", icon: "📖", color: "border-pink-500/30 bg-pink-500/10 text-pink-300" };
      case "VERTICAL_VIDEO_9_16":
        return { label: "Short-Form 9:16 (60 FPS)", icon: "📱", color: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300" };
      case "WEBXR_HOLODECK":
        return { label: "WebXR 4D Spatial Room", icon: "🥽", color: "border-purple-500/30 bg-purple-500/10 text-purple-300" };
      case "AUDIO_LIGHT_NOVEL":
        return { label: "Audio Light Novel (Foley)", icon: "🎧", color: "border-amber-500/30 bg-amber-500/10 text-amber-300" };
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-xl p-6 shadow-2xl text-white space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <h3 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              AniTranscode Universal AI — Multi-Format Publishing
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            One-Click Transmuxing: Manga Strip • Vertical Video 9:16 • WebXR Holodeck • Audio Light Novel
          </p>
        </div>

        <button
          onClick={handleTranscode}
          disabled={isTranscoding}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 hover:opacity-90 transition-opacity disabled:opacity-40"
        >
          {isTranscoding ? "Transcoding All Formats..." : "⚡ Transcode Project Formats"}
        </button>
      </div>

      {/* Output Format Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {outputs.map((out) => {
          const badge = getFormatBadge(out.format_type);
          return (
            <div
              key={out.id || out.format_type}
              className="p-4 rounded-xl border border-white/10 bg-white/5 space-y-3 hover:border-white/20 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-1 rounded-full text-xs font-mono border flex items-center gap-1.5 ${badge.color}`}>
                  <span>{badge.icon}</span>
                  <span>{badge.label}</span>
                </span>
                <span className="text-[11px] font-mono text-emerald-400 font-semibold">READY</span>
              </div>

              <div className="text-xs font-mono text-slate-400 truncate">
                Asset URI: <span className="text-slate-200">{out.asset_url}</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                <span className="text-slate-500">Auto-Reframed 9:16 Focal Lock</span>
                <a
                  href={out.asset_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
                >
                  Download Asset →
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
