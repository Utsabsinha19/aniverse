"use client";

import React, { useState } from "react";
import {
  type LocalizedDubPackage,
  type SubtitleCue,
  generateMangaWebVTT,
} from "@/core/clients/dubbing-studio";
import { SUPPORTED_DUB_LANGUAGES } from "@/core/clients/neural-dub";

interface DubbingTimelineEditorProps {
  initialPackages?: LocalizedDubPackage[];
  animationId?: string;
}

export default function DubbingTimelineEditor({
  initialPackages = [],
  animationId = "anim-proj-cyber-01",
}: DubbingTimelineEditorProps) {
  const [selectedLanguage, setSelectedLanguage] = useState("en");
  const [activeTab, setActiveTab] = useState<"STEMS" | "SUBTITLES">("STEMS");

  const [cues, setCues] = useState<SubtitleCue[]>([
    {
      id: "cue-1",
      startTime: "00:00:01.200",
      endTime: "00:00:03.800",
      speaker: "Ren",
      japaneseText: "我が影の刃を受けよ！",
      translatedText: "Take the strike of my shadow blade!",
      onomatopoeiaEffect: "SHIIIIIN • FLASH",
    },
    {
      id: "cue-2",
      startTime: "00:00:04.100",
      endTime: "00:00:06.500",
      speaker: "Villain",
      japaneseText: "馬鹿な…この力はどこから！？",
      translatedText: "Impossible... where did this power come from!?",
      onomatopoeiaEffect: "DODODODO • RUMBLE",
    },
  ]);

  const vttOutput = generateMangaWebVTT(cues);

  return (
    <div className="relative rounded-3xl border border-line bg-panel/80 p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
      {/* Glow */}
      <div className="absolute top-0 right-10 h-64 w-64 bg-cyan/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-3 w-3 rounded-full bg-pink animate-pulse" />
            <h3 className="font-display text-xl font-bold tracking-wide text-ink">
              AniDub Global Studio • Multi-Stem Separation & Localization
            </h3>
          </div>
          <p className="mt-1 text-xs text-ink-dim font-mono">
            Demucs v4 Neural Stem Isolation • 12-Language Emotional Synthesis • Manga Onomatopoeia VTT
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="rounded-xl border border-pink/40 bg-void px-3 py-1.5 font-bold text-pink focus:outline-none"
          >
            {SUPPORTED_DUB_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.flag} {l.name} ({l.code.toUpperCase()})
              </option>
            ))}
          </select>

          <div className="flex rounded-xl border border-line bg-void p-0.5">
            <button
              onClick={() => setActiveTab("STEMS")}
              className={`px-3 py-1 rounded-lg font-bold text-xs ${
                activeTab === "STEMS"
                  ? "bg-pink text-white"
                  : "text-ink-dim hover:text-white"
              }`}
            >
              Audio Stems
            </button>
            <button
              onClick={() => setActiveTab("SUBTITLES")}
              className={`px-3 py-1 rounded-lg font-bold text-xs ${
                activeTab === "SUBTITLES"
                  ? "bg-cyan text-void"
                  : "text-ink-dim hover:text-white"
              }`}
            >
              Manga Subtitles
            </button>
          </div>
        </div>
      </div>

      {/* Audio Stems Visualizer */}
      {activeTab === "STEMS" ? (
        <div className="relative z-10 space-y-4">
          {/* Stem 1: Dialogue */}
          <div className="rounded-2xl border border-line bg-void/80 p-4">
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="font-bold text-pink">Stem 1: Isolated Dialogue (Vocals)</span>
              <span className="text-ink-dim">SNR: 25.4 dB • Demucs v4</span>
            </div>
            <div className="h-10 rounded-xl bg-void border border-line/60 flex items-center px-3 gap-1 overflow-hidden">
              {Array.from({ length: 48 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    height: `${Math.max(15, Math.sin(i * 0.4) * 80 + 20)}%`,
                  }}
                  className="flex-1 bg-pink/60 rounded-full"
                />
              ))}
            </div>
          </div>

          {/* Stem 2: OST Music */}
          <div className="rounded-2xl border border-line bg-void/80 p-4">
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="font-bold text-cyan">Stem 2: Original Soundtrack (OST)</span>
              <span className="text-ink-dim">Lossless Stereo FLAC • 48kHz</span>
            </div>
            <div className="h-10 rounded-xl bg-void border border-line/60 flex items-center px-3 gap-1 overflow-hidden">
              {Array.from({ length: 48 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    height: `${Math.max(20, Math.cos(i * 0.3) * 60 + 35)}%`,
                  }}
                  className="flex-1 bg-cyan/60 rounded-full"
                />
              ))}
            </div>
          </div>

          {/* Stem 3: Foley & Effects */}
          <div className="rounded-2xl border border-line bg-void/80 p-4">
            <div className="flex items-center justify-between text-xs font-mono mb-2">
              <span className="font-bold text-white">Stem 3: Environmental Foley & SFX</span>
              <span className="text-ink-dim">Spatialized 3D Binaural</span>
            </div>
            <div className="h-10 rounded-xl bg-void border border-line/60 flex items-center px-3 gap-1 overflow-hidden">
              {Array.from({ length: 48 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    height: `${Math.max(10, Math.sin(i * 0.8) * 40 + 25)}%`,
                  }}
                  className="flex-1 bg-white/40 rounded-full"
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Manga Subtitles & Onomatopoeia Tab */
        <div className="relative z-10 space-y-4">
          <div className="rounded-2xl border border-line bg-void/90 p-4 font-mono text-xs">
            <span className="text-cyan font-bold block mb-3 uppercase tracking-wider">
              Manga-Styled WebVTT Output Preview:
            </span>
            <pre className="text-ink-dim bg-void p-3 rounded-xl border border-line/60 overflow-x-auto text-[11px] leading-relaxed">
              {vttOutput}
            </pre>
          </div>

          <div className="flex flex-wrap gap-2">
            {cues.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-line bg-void/70 p-3 text-xs font-mono flex-1 min-w-[280px]"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-pink">{c.speaker}</span>
                  <span className="text-ink-faint text-[10px]">
                    {c.startTime} → {c.endTime}
                  </span>
                </div>
                <p className="text-white text-xs">{c.translatedText}</p>
                {c.onomatopoeiaEffect && (
                  <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold text-cyan bg-cyan/10 border border-cyan/20">
                    SFX: {c.onomatopoeiaEffect}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
