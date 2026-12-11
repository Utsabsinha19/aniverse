"use client";

import { useState, useEffect } from "react";
import {
  SUPPORTED_DUB_LANGUAGES,
  type SupportedLanguageCode,
  type LipSyncShaderTransform,
  calculateLipSyncShaderTransforms,
} from "@/core/clients/neural-dub";
import {
  updateMeshNodeTelemetry,
  type P2PMeshNode,
} from "@/core/clients/p2p-mesh";

interface P2pPlayerProps {
  malId: number;
  title: string;
  initialVideoUrl?: string;
  userId?: string;
}

export default function P2pPlayer({
  malId,
  title,
  initialVideoUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  userId = "usr-demo-01",
}: P2pPlayerProps) {
  const [selectedLanguage, setSelectedLanguage] =
    useState<SupportedLanguageCode>("ja");
  const [activePeers, setActivePeers] = useState(6);
  const [bytesShared, setBytesShared] = useState(485 * 1024 * 1024); // 485 MB
  const [isPlaying, setIsPlaying] = useState(true);
  const [lipSyncData, setLipSyncData] = useState<LipSyncShaderTransform>({
    mouth_open: 0.45,
    jaw_drop: 0.3,
    mouth_pucker: 0.1,
    phoneme: "AA",
    timestamp_ms: 1200,
  });
  const [latencyMs, setLatencyMs] = useState(28);

  // Dynamic simulation of P2P swarm telemetry & real-time lip-sync frequency analysis
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate chunk sharing
      const chunkBytes = Math.floor(256 * 1024 + Math.random() * 512 * 1024);
      setBytesShared((prev) => prev + chunkBytes);

      // Random frequency spectrum mock
      const mockFrequencies = Array.from({ length: 32 }, () =>
        Math.floor(Math.random() * 255)
      );
      const transform = calculateLipSyncShaderTransforms(
        mockFrequencies,
        Date.now()
      );
      setLipSyncData(transform);

      setLatencyMs(Math.floor(24 + Math.random() * 18));
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  const mbShared = (bytesShared / (1024 * 1024)).toFixed(1);
  // ~85% origin reduction metric
  const bandwidthSavings = 85;

  return (
    <div className="relative rounded-3xl border border-line bg-panel/80 p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
      {/* Glow */}
      <div className="absolute top-0 left-1/4 h-48 w-96 bg-pink/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-green-400 animate-pulse" />
            <h3 className="font-display text-lg font-bold text-white">
              {title}
            </h3>
          </div>
          <p className="text-xs text-ink-dim font-mono mt-0.5">
            AniMesh P2P Video Swarm • AniVoice Live Engine Neural Dubbing
          </p>
        </div>

        {/* Mesh Bandwidth Savings Badge */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-cyan/40 bg-cyan/10 px-3 py-1 text-xs font-mono font-bold text-cyan">
            <span>⚡ {bandwidthSavings}% Origin Bandwidth Saved</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-pink/40 bg-pink/10 px-3 py-1 text-xs font-mono font-bold text-pink">
            <span>👥 {activePeers} Mesh Peers</span>
          </div>
        </div>
      </div>

      {/* Video Viewport */}
      <div className="relative z-10 aspect-video w-full rounded-2xl border border-line bg-void overflow-hidden flex flex-col justify-between p-4">
        {/* Top Video Overlay: P2P & Lip-sync metrics */}
        <div className="flex items-center justify-between text-[11px] font-mono text-white/80 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
          <div className="flex items-center gap-3">
            <span className="text-pink font-bold">P2P WEBRTC DATACHANNEL</span>
            <span className="text-ink-faint">|</span>
            <span>Shared: {mbShared} MB</span>
            <span className="text-ink-faint">|</span>
            <span>Latency: {latencyMs}ms</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-cyan font-bold">WebGL Lip-Sync:</span>
            <span className="text-white">
              Phoneme: [{lipSyncData.phoneme}] (Open: {lipSyncData.mouth_open})
            </span>
          </div>
        </div>

        {/* Center Anime Video Simulation Graphic */}
        <div className="flex flex-col items-center justify-center my-auto">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-pink/20 border border-pink/40 text-pink text-3xl shadow-pink-glow">
            ▶
          </div>
          <span className="font-display text-sm font-bold text-ink mt-3">
            HLS Video Swarm Streaming • 1080p 60FPS
          </span>
          <span className="font-mono text-[10px] text-ink-dim">
            Encrypted chunk relay across WebRTC DataChannels
          </span>
        </div>

        {/* Bottom Video Controls */}
        <div className="flex items-center justify-between bg-black/70 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
          <div className="flex items-center gap-4 text-xs font-mono text-white">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="text-pink font-bold hover:brightness-120"
            >
              {isPlaying ? "PAUSE" : "PLAY"}
            </button>
            <span className="text-ink-dim">04:22 / 24:15</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-ink-dim uppercase">
              Audio Dub Track:
            </span>
            <select
              value={selectedLanguage}
              onChange={(e) =>
                setSelectedLanguage(e.target.value as SupportedLanguageCode)
              }
              className="rounded-lg border border-pink/40 bg-void/90 px-2 py-1 text-xs font-mono font-bold text-pink focus:outline-none"
            >
              {SUPPORTED_DUB_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name} ({l.code.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Footer Neural Dub Telemetry */}
      <div className="relative z-10 mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
        <div className="rounded-xl border border-line bg-void/70 p-3">
          <span className="text-ink-dim block text-[10px]">Zero-Shot Cloned Voice</span>
          <span className="font-bold text-white mt-1 block">Demucs + Whisper Turbo</span>
          <span className="text-cyan text-[10px]">Synthesized under 50ms</span>
        </div>
        <div className="rounded-xl border border-line bg-void/70 p-3">
          <span className="text-ink-dim block text-[10px]">P2P Mesh Swarm Ratio</span>
          <span className="font-bold text-white mt-1 block">85% P2P / 15% CDN</span>
          <span className="text-green-400 text-[10px]">Sub-10ms peer variance</span>
        </div>
        <div className="rounded-xl border border-line bg-void/70 p-3">
          <span className="text-ink-dim block text-[10px]">Decentralized Rewards</span>
          <span className="font-bold text-white mt-1 block">Mesh Incentive Badges</span>
          <span className="text-pink text-[10px]">Relay Node Pro Active</span>
        </div>
      </div>
    </div>
  );
}
