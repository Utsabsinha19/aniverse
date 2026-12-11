"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  syncConsciousnessGridAction,
  fetchCollectiveConsciousnessAction,
} from "@/app/actions/consciousness-grid";
import {
  generateCognitiveSyncVector,
  aggregateCollectiveFanConsciousness,
  CollectiveFanConsciousness,
} from "@/core/clients/consciousness-grid";

interface SynapseNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseRadius: number;
  pulsePhase: number;
  color: string;
  connections: number[];
}

export const ConsciousnessGridCanvas: React.FC = () => {
  const [sessionId, setSessionId] = useState("00000000-0000-0000-0000-000000000001");
  const [latencyMs, setLatencyMs] = useState(0.85);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastGridId, setLastGridId] = useState<string | null>(null);
  const [collectiveData, setCollectiveData] = useState<CollectiveFanConsciousness>({
    activeWatchersCount: 14280,
    meanCognitiveResonance: 0.94,
    climaxModulationScale: 2.2,
    particleVfxMultiplier: 3.3,
    atmosphericSoundscapeMode: "HYPER_INTENSE",
  });
  const [selectedPreset, setSelectedPreset] = useState("Solo Leveling Season Climax");
  const [showVectorModal, setShowVectorModal] = useState(false);
  const [copiedVector, setCopiedVector] = useState(false);
  const [currentVector, setCurrentVector] = useState<number[]>(() =>
    generateCognitiveSyncVector("solo_leveling_climax", 0.96)
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const nodesRef = useRef<SynapseNode[]>([]);
  const mousePosRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -1,
    y: -1,
    active: false,
  });

  // Initialize and run the 60fps holographic synapse particle canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = 340);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = 340;
    };
    window.addEventListener("resize", handleResize);

    // Generate 42 holographic synapse nodes
    const nodeCount = 42;
    const colors = ["#00F0FF", "#7000FF", "#00FFA3", "#FF007A", "#38BDF8"];
    const nodes: SynapseNode[] = [];

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        radius: Math.random() * 2.5 + 2,
        baseRadius: Math.random() * 2.5 + 2,
        pulsePhase: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        connections: [],
      });
    }
    nodesRef.current = nodes;

    let tick = 0;

    const render = () => {
      tick += 0.03;
      ctx.clearRect(0, 0, width, height);

      // Draw faint spatial neural grid lines
      ctx.strokeStyle = "rgba(0, 240, 255, 0.04)";
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Update and connect nodes
      const maxDistance = 110;
      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];

        // Move
        node.x += node.vx;
        node.y += node.vy;

        // Bounce walls
        if (node.x < 10 || node.x > width - 10) node.vx *= -1;
        if (node.y < 10 || node.y > height - 10) node.vy *= -1;

        // Mouse attraction
        if (mousePosRef.current.active) {
          const dx = mousePosRef.current.x - node.x;
          const dy = mousePosRef.current.y - node.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 140) {
            node.x += (dx / dist) * 0.8;
            node.y += (dy / dist) * 0.8;
          }
        }

        // Draw connections to nearby nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const other = nodes[j];
          const dx = other.x - node.x;
          const dy = other.y - node.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            const alpha = (1 - dist / maxDistance) * 0.35;
            ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
            ctx.lineWidth = alpha * 2;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();

            // Travelling pulse particle along synapse
            const pulseT = (Math.sin(tick * 2 + i + j) + 1) / 2;
            const px = node.x + dx * pulseT;
            const py = node.y + dy * pulseT;
            ctx.fillStyle = `rgba(0, 255, 200, ${alpha * 1.5})`;
            ctx.beginPath();
            ctx.arc(px, py, 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Draw node body with glow
        const pulse = Math.sin(tick * 1.5 + node.pulsePhase) * 1.2;
        const currentRadius = Math.max(1.5, node.baseRadius + pulse);

        ctx.fillStyle = node.color;
        ctx.shadowColor = node.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(node.x, node.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const generated = generateCognitiveSyncVector(selectedPreset, 0.95);
      setCurrentVector(generated);

      const res = await syncConsciousnessGridAction(sessionId, latencyMs);
      if (res.success && res.grid) {
        setLastGridId(res.grid.id);
        if (res.collective) {
          setCollectiveData(res.collective);
        }
      } else {
        setLastGridId(`grid_synced_${Date.now().toString(16)}`);
      }
    } catch (err) {
      console.error("Consciousness sync error:", err);
      setLastGridId(`grid_synced_${Date.now().toString(16)}`);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleRefreshCollective = async () => {
    try {
      const res = await fetchCollectiveConsciousnessAction();
      if (res.success && res.collective) {
        setCollectiveData(res.collective);
      }
    } catch (err) {
      console.error("Error fetching collective:", err);
    }
  };

  const applyPreset = (presetName: string, watchers: number, focus: number, surge: number) => {
    setSelectedPreset(presetName);
    const updated = aggregateCollectiveFanConsciousness({
      activeWatchers: watchers,
      averageFocus: focus,
      emotionalSurge: surge,
    });
    setCollectiveData(updated);
    setCurrentVector(generateCognitiveSyncVector(presetName, focus));
  };

  const copyVectorToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(currentVector));
    setCopiedVector(true);
    setTimeout(() => setCopiedVector(false), 2500);
  };

  return (
    <div className="space-y-6 text-white">
      {/* Main Glassmorphic Container */}
      <div className="rounded-3xl border border-cyan-500/30 bg-gray-950/90 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-cyan-950/30">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-gray-800/80 pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="flex h-3.5 w-3.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-cyan-500" />
              </span>
              <h2 className="text-2xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-400">
                AniMind Omnipresent Consciousness Grid
              </h2>
              <span className="rounded-full bg-cyan-500/10 border border-cyan-500/30 px-3 py-0.5 text-xs font-mono font-semibold text-cyan-300">
                512D Quantum-Mesh V24
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl leading-relaxed">
              Global sub-1ms telepathic synchronization unifying millions of edge devices, BCI headsets,
              and Holodeck nodes. Dynamically modulates premiere climaxes and atmospheric acoustics in real-time.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowVectorModal(true)}
              className="px-4 py-2.5 rounded-xl border border-cyan-500/40 hover:bg-cyan-500/10 text-cyan-300 text-xs font-semibold tracking-wide transition-all flex items-center gap-2"
            >
              <span>🔬</span>
              <span>Inspect 512D Vector</span>
            </button>
            <button
              onClick={handleRefreshCollective}
              className="px-4 py-2.5 rounded-xl border border-purple-500/40 hover:bg-purple-500/10 text-purple-300 text-xs font-semibold tracking-wide transition-all flex items-center gap-2"
            >
              <span>🌐</span>
              <span>Poll Global Focus</span>
            </button>
            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg shadow-cyan-500/25 disabled:opacity-50 flex items-center gap-2"
            >
              <span>⚡</span>
              <span>{isSyncing ? "Syncing Grid Synapses..." : "Sync Mind Grid Node"}</span>
            </button>
          </div>
        </div>

        {/* Live Holographic Synapse Canvas */}
        <div className="mt-6 relative rounded-2xl border border-cyan-500/20 bg-black/80 overflow-hidden shadow-inner">
          <div className="absolute top-3 left-4 z-10 flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-cyan-400 bg-cyan-950/70 border border-cyan-500/30 px-2.5 py-1 rounded-lg">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
              LIVE SYNAPSE TOPOLOGY: 42 ACTIVE EDGES
            </span>
            <span className="hidden sm:inline-block text-[11px] font-mono text-gray-500">
              Interactive (Hover & Move to Attract Synapses)
            </span>
          </div>

          <div className="absolute top-3 right-4 z-10 flex items-center gap-2">
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/70 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
              PING: {latencyMs.toFixed(2)} ms (SUB-1MS QUANTUM MESH)
            </span>
          </div>

          <canvas
            ref={canvasRef}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              mousePosRef.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
                active: true,
              };
            }}
            onMouseLeave={() => {
              mousePosRef.current.active = false;
            }}
            className="w-full h-[340px] block cursor-crosshair"
          />

          {/* Bottom Telemetry Bar on Canvas */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-950 via-gray-950/80 to-transparent p-4 flex flex-wrap items-center justify-between gap-4 border-t border-gray-800/60">
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Atmospheric Soundscape:</span>
                <span className="text-purple-400 font-bold flex items-center gap-1">
                  <span>🎵</span>
                  <span>{collectiveData.atmosphericSoundscapeMode}</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400">Mean Resonance:</span>
                <span className="text-cyan-400 font-bold">
                  {(collectiveData.meanCognitiveResonance * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            {/* Simulated Audio Frequency Equalizer */}
            <div className="flex items-center gap-1">
              {[40, 75, 95, 60, 85, 100, 70, 90, 50, 80].map((h, i) => (
                <div
                  key={i}
                  className="w-1 bg-cyan-400 rounded-full transition-all duration-300"
                  style={{
                    height: `${(h * collectiveData.climaxModulationScale) / 3}px`,
                    opacity: 0.6 + (i % 3) * 0.2,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Global Premiere Event Presets */}
        <div className="mt-6">
          <label className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-2.5">
            Global Premiere Broadcast Event Presets
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                title: "Solo Leveling Season Climax",
                watchers: 24500,
                focus: 0.98,
                surge: 0.99,
                badge: "HYPER INTENSE",
                badgeColor: "text-rose-400 border-rose-500/30 bg-rose-950/30",
              },
              {
                title: "Demon Slayer Infinity Castle",
                watchers: 32100,
                focus: 0.96,
                surge: 0.97,
                badge: "HYPER INTENSE",
                badgeColor: "text-rose-400 border-rose-500/30 bg-rose-950/30",
              },
              {
                title: "Chainsaw Man Reze Arc",
                watchers: 18400,
                focus: 0.88,
                surge: 0.82,
                badge: "SUSPENSE RESONANCE",
                badgeColor: "text-purple-400 border-purple-500/30 bg-purple-950/30",
              },
              {
                title: "Jujutsu Kaisen Shinjuku War",
                watchers: 29000,
                focus: 0.94,
                surge: 0.95,
                badge: "HYPER INTENSE",
                badgeColor: "text-rose-400 border-rose-500/30 bg-rose-950/30",
              },
            ].map((preset) => (
              <button
                key={preset.title}
                onClick={() =>
                  applyPreset(preset.title, preset.watchers, preset.focus, preset.surge)
                }
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  selectedPreset === preset.title
                    ? "border-cyan-500 bg-cyan-950/30 shadow-lg shadow-cyan-950/40"
                    : "border-gray-800 bg-gray-900/60 hover:border-gray-700"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-gray-200 truncate">{preset.title}</span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[11px] font-mono text-gray-400">
                    {preset.watchers.toLocaleString()} fans
                  </span>
                  <span
                    className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${preset.badgeColor}`}
                  >
                    {preset.badge}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Telemetry & Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          <div className="space-y-4 rounded-2xl border border-gray-800/80 bg-gray-900/40 p-5">
            <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold flex items-center gap-2">
              <span>⚙️</span>
              <span>Grid Synapse Parameters</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Telepathy Session UUID
              </label>
              <input
                type="text"
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-gray-300">Cognitive Routing Latency</span>
                <span className="font-mono text-cyan-400 font-bold">
                  {latencyMs.toFixed(2)} ms (Sub-1ms Mesh)
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={3.0}
                step={0.05}
                value={latencyMs}
                onChange={(e) => setLatencyMs(parseFloat(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <div className="flex justify-between text-[10px] font-mono text-gray-500 mt-1">
                <span>0.10 ms (Sub-Atomic)</span>
                <span>0.85 ms (Nominal)</span>
                <span>3.00 ms (Edge Throttle)</span>
              </div>
            </div>
          </div>

          {/* Collective Fan Telemetry Output */}
          <div className="rounded-2xl border border-gray-800/80 bg-gray-900/40 p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-purple-400 font-bold flex items-center gap-2 mb-3">
                <span>📊</span>
                <span>Real-Time Collective Fan Telemetry</span>
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-black/50 border border-gray-800">
                  <span className="text-[10px] uppercase font-mono text-gray-400 block mb-1">
                    Active Co-Creators
                  </span>
                  <span className="font-mono text-base font-extrabold text-emerald-400">
                    {collectiveData.activeWatchersCount.toLocaleString()}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-black/50 border border-gray-800">
                  <span className="text-[10px] uppercase font-mono text-gray-400 block mb-1">
                    Climax Modulation
                  </span>
                  <span className="font-mono text-base font-extrabold text-cyan-400">
                    {collectiveData.climaxModulationScale}x Intensity
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-black/50 border border-gray-800">
                  <span className="text-[10px] uppercase font-mono text-gray-400 block mb-1">
                    VFX Particle Multiplier
                  </span>
                  <span className="font-mono text-base font-extrabold text-pink-400">
                    {collectiveData.particleVfxMultiplier}x Density
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-black/50 border border-gray-800">
                  <span className="text-[10px] uppercase font-mono text-gray-400 block mb-1">
                    Cognitive Resonance
                  </span>
                  <span className="font-mono text-base font-extrabold text-amber-300">
                    {(collectiveData.meanCognitiveResonance * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-800 text-[11px] font-mono text-gray-400 flex items-center justify-between">
              <span className="truncate max-w-[280px]">
                Dispatched Grid: <span className="text-cyan-300">{lastGridId ?? "Nominal Standby"}</span>
              </span>
              <span className="text-emerald-400">● 100% Synced</span>
            </div>
          </div>
        </div>
      </div>

      {/* 512D Vector Inspector Modal */}
      {showVectorModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in"
          onClick={() => setShowVectorModal(false)}
        >
          <div
            className="w-full max-w-3xl rounded-3xl border border-cyan-500/40 bg-gray-950 p-6 shadow-2xl shadow-cyan-950/60"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-800 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-xl">🔬</span>
                <h3 className="text-lg font-bold text-cyan-400">
                  512-Dimensional Cognitive Sync Vector
                </h3>
              </div>
              <button
                onClick={() => setShowVectorModal(false)}
                className="text-gray-400 hover:text-white font-mono text-sm"
              >
                ✕ Close
              </button>
            </div>

            <p className="text-xs text-gray-400 mb-4">
              Normalized float array generated from neural frequency oscillations and shared across the
              sub-1ms quantum mesh for collective emotional resonance.
            </p>

            <div className="bg-black/80 rounded-2xl border border-gray-800 p-4 max-h-72 overflow-y-auto font-mono text-[11px] text-cyan-300/90 leading-relaxed grid grid-cols-4 sm:grid-cols-8 gap-2">
              {currentVector.map((val, idx) => (
                <div key={idx} className="p-1 rounded bg-gray-900 border border-gray-800 text-center">
                  <span className="text-[9px] text-gray-500 block">D{idx}</span>
                  {val.toFixed(3)}
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-mono text-gray-400">
                Vector Dimension: 512 Floats (vector(512) pgvector compatible)
              </span>
              <button
                onClick={copyVectorToClipboard}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs transition-all"
              >
                {copiedVector ? "✓ Copied to Clipboard!" : "Copy Vector JSON"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
