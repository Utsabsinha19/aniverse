"use client";

import React, { useState, useEffect } from "react";
import {
  type LiveVtuberStream,
  type VtuberExpression,
  type ChatInteractionTrigger,
  evaluateChatToAvatarTrigger,
} from "@/core/clients/vtuber";

interface VtuberAvatarCanvasProps {
  initialStream?: LiveVtuberStream;
  onExpressionChange?: (expr: VtuberExpression) => void;
}

export default function VtuberAvatarCanvas({
  initialStream,
  onExpressionChange,
}: VtuberAvatarCanvasProps) {
  const [stream, setStream] = useState<LiveVtuberStream>(
    initialStream || {
      id: "stream-default",
      user_id: "usr-demo-01",
      stream_title: "AniStreamer Live Manga Review & Character Mocap",
      active_avatar_id: "ANI_CYBER_NEKO_V2",
      viewer_count: 850,
      started_at: new Date().toISOString(),
      is_live: true,
      active_expression: "JOY",
    }
  );

  const [activeExpression, setActiveExpression] =
    useState<VtuberExpression>("JOY");
  const [isMicActive, setIsMicActive] = useState(true);
  const [audioLevel, setAudioLevel] = useState(42);
  const [activeTrigger, setActiveTrigger] = useState<ChatInteractionTrigger | null>(
    null
  );

  // Audio level & blinking animation simulation
  useEffect(() => {
    const interval = setInterval(() => {
      if (isMicActive) {
        setAudioLevel(Math.floor(20 + Math.random() * 65));
      } else {
        setAudioLevel(0);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [isMicActive]);

  function handleTriggerChat(message: string, amount?: number) {
    const trig = evaluateChatToAvatarTrigger("OtakuFan", message, amount);
    setActiveTrigger(trig);
    setActiveExpression(trig.triggered_expression);
    if (onExpressionChange) onExpressionChange(trig.triggered_expression);
  }

  return (
    <div className="relative rounded-3xl border border-line bg-panel/80 p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
      {/* Background Neon Glow */}
      <div className="absolute top-0 right-1/3 h-64 w-64 bg-pink/20 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-3 w-3 rounded-full bg-red-500 animate-pulse" />
            <h3 className="font-display text-xl font-bold tracking-wide text-ink">
              AniStreamer AI • Live VTuber Studio
            </h3>
          </div>
          <p className="mt-1 text-xs text-ink-dim font-mono">
            Zero-Latency Audio Mouth Tracking • Chat Sentiment Reactive Expressions
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-1 font-bold text-red-400">
            <span>● LIVE</span>
            <span className="text-white font-normal">
              {stream.viewer_count.toLocaleString()} Viewers
            </span>
          </span>

          <button
            onClick={() => setIsMicActive(!isMicActive)}
            className={`px-3 py-1 rounded-xl border font-bold transition-all ${
              isMicActive
                ? "border-green-500/40 bg-green-500/10 text-green-400"
                : "border-line bg-void text-ink-dim"
            }`}
          >
            {isMicActive ? "🎙️ Mic Active" : "🔇 Mic Muted"}
          </button>
        </div>
      </div>

      {/* Avatar Viewport */}
      <div className="relative z-10 aspect-video w-full rounded-2xl border border-line/80 bg-void overflow-hidden flex flex-col items-center justify-center p-6 text-center">
        {/* Chat Superchat Notification Pop-up */}
        {activeTrigger && (
          <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between rounded-xl border border-pink/40 bg-pink/20 backdrop-blur-md px-4 py-2 text-xs font-mono text-white animate-fade-in">
            <div className="flex items-center gap-2">
              <span className="text-pink font-bold">
                {activeTrigger.amount_usd ? `★ ₹${activeTrigger.amount_usd} Superchat:` : "💬 Chat Alert:"}
              </span>
              <span>&quot;{activeTrigger.message}&quot;</span>
            </div>
            <span className="text-cyan font-bold">[{activeTrigger.sound_effect}]</span>
          </div>
        )}

        {/* Live Anime VTuber Avatar Graphic */}
        <div className="relative flex flex-col items-center animate-pulse duration-700">
          <div className="relative flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-tr from-pink via-purple-600 to-cyan p-1.5 shadow-[0_0_40px_rgba(255,46,144,0.35)]">
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-void text-6xl select-none">
              {activeExpression === "JOY" ? "😄" : activeExpression === "SURPRISED" ? "😲" : activeExpression === "SMUG" ? "😏" : activeExpression === "ANGRY" ? "😡" : activeExpression === "WINK" ? "😉" : "🙂"}
            </div>

            {/* Speaking Mouth Activity Ring */}
            {isMicActive && audioLevel > 30 && (
              <div
                style={{ transform: `scale(${1.0 + audioLevel / 200})` }}
                className="absolute -inset-3 rounded-full border-2 border-pink/50 border-dashed animate-spin duration-3000 pointer-events-none transition-transform"
              />
            )}
          </div>

          <span className="mt-3 font-display text-base font-black text-white tracking-wider">
            {stream.active_avatar_id}
          </span>
          <span className="font-mono text-xs text-pink font-bold mt-0.5">
            Expression: [{activeExpression}]
          </span>
        </div>

        {/* Microphone Audio Waveform Bar */}
        <div className="absolute bottom-4 left-6 right-6 flex items-center gap-3 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-xs font-mono">
          <span className="text-ink-dim text-[10px] uppercase">Audio Input:</span>
          <div className="flex-1 h-2 rounded-full bg-void overflow-hidden">
            <div
              style={{ width: `${audioLevel}%` }}
              className="h-full bg-gradient-to-r from-cyan to-pink transition-all duration-100 rounded-full"
            />
          </div>
          <span className="text-white text-[10px] font-bold">{audioLevel} dB</span>
        </div>
      </div>

      {/* Expression Triggers & Chat Simulation Controls */}
      <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-ink-dim">Manual Expression:</span>
          {(["NEUTRAL", "JOY", "SURPRISED", "SMUG", "ANGRY", "WINK"] as VtuberExpression[]).map(
            (expr) => (
              <button
                key={expr}
                onClick={() => {
                  setActiveExpression(expr);
                  if (onExpressionChange) onExpressionChange(expr);
                }}
                className={`rounded-xl border px-2.5 py-1 text-xs font-mono font-semibold transition-all ${
                  activeExpression === expr
                    ? "border-pink bg-pink/20 text-pink shadow-pink-glow"
                    : "border-line bg-panel2 text-ink-dim hover:text-white"
                }`}
              >
                {expr}
              </button>
            )
          )}
        </div>

        {/* Chat Superchat Simulation */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-ink-dim">Simulate Chat:</span>
          <button
            onClick={() => handleTriggerChat("NANI?! That plot twist was insane!", undefined)}
            className="rounded-xl border border-cyan/40 bg-cyan/10 px-3 py-1 text-xs font-mono text-cyan hover:bg-cyan/20"
          >
            &quot;NANI?!&quot;
          </button>
          <button
            onClick={() => handleTriggerChat("Huge donation for you Ani!!", 50)}
            className="rounded-xl border border-pink/40 bg-pink/10 px-3 py-1 text-xs font-mono text-pink hover:bg-pink/20 font-bold"
          >
            ₹50 Superchat
          </button>
        </div>
      </div>
    </div>
  );
}
