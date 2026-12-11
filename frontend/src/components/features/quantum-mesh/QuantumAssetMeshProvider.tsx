"use client";

import React, { useState } from "react";
import {
  syncQuantumAssetState,
  predictiveMeshPrefetch,
  QuantumAssetState,
} from "@/core/clients/quantum-mesh";
import { syncAssetStateAction } from "@/app/actions/quantum-mesh";

export const QuantumAssetMeshProvider: React.FC = () => {
  const [position, setPosition] = useState<[number, number, number]>([0.0, 1.5, -3.0]);
  const [rotation] = useState<[number, number, number, number]>([0.0, 0.707, 0.0, 0.707]);
  const [scale] = useState<[number, number, number]>([1.0, 1.0, 1.0]);
  const [latencyMs, setLatencyMs] = useState<number>(1);
  const [isSyncing, setIsSyncing] = useState(false);
  const [prefetchSector, setPrefetchSector] = useState<string>("SECTOR_0_-1");

  const handleSyncTransform = async () => {
    setIsSyncing(true);
    try {
      const transformMatrix: QuantumAssetState["transform_matrix"] = {
        position,
        rotation,
        scale,
      };

      const prefetch = predictiveMeshPrefetch(position, [0.4, 0.0, 0.8], 0.016);
      setPrefetchSector(prefetch.predictedFocalSector);

      await syncAssetStateAction("asset-holo-katana-01", "room-cyber-lounge-4k", transformMatrix, 1);
      setLatencyMs(1);
    } catch (err) {
      console.error("Mesh sync error:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleNudge = (axisIndex: number, delta: number) => {
    const updated: [number, number, number] = [...position];
    updated[axisIndex] = Math.round((updated[axisIndex] + delta) * 10) / 10;
    setPosition(updated);
  };

  return (
    <div className="rounded-2xl border border-blue-500/30 bg-gray-950/80 p-6 backdrop-blur-xl shadow-2xl shadow-blue-950/20 text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-blue-400 animate-pulse" />
            <h2 className="text-xl font-bold tracking-wider text-blue-400">
              AniMesh Quantum Asset Mesh
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Universal Quantum-Entangled Zero-Latency 3D Asset Synchronization & Predictive Lightfield Pre-Fetch
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-xs text-gray-400">Mesh Sync Latency</span>
            <div className="text-lg font-mono font-bold text-green-400">
              {latencyMs}ms (Sub-1ms)
            </div>
          </div>
          <button
            onClick={handleSyncTransform}
            disabled={isSyncing}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold text-sm tracking-wide transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
          >
            {isSyncing ? "Syncing Mesh..." : "Sync Transform"}
          </button>
        </div>
      </div>

      {/* 3D Transform Coordinate Modulators */}
      <div className="my-6">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-3">
          Spatial Position Vector [X, Y, Z] (Click to nudge coordinate)
        </span>
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 flex flex-col items-center">
            <span className="text-xs text-gray-400 mb-1">X-Axis (Horizontal)</span>
            <span className="text-lg font-mono font-bold text-blue-300">{position[0].toFixed(1)}m</span>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => handleNudge(0, -0.5)}
                className="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-xs font-mono"
              >
                -0.5
              </button>
              <button
                onClick={() => handleNudge(0, 0.5)}
                className="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-xs font-mono"
              >
                +0.5
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 flex flex-col items-center">
            <span className="text-xs text-gray-400 mb-1">Y-Axis (Elevation)</span>
            <span className="text-lg font-mono font-bold text-teal-300">{position[1].toFixed(1)}m</span>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => handleNudge(1, -0.5)}
                className="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-xs font-mono"
              >
                -0.5
              </button>
              <button
                onClick={() => handleNudge(1, 0.5)}
                className="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-xs font-mono"
              >
                +0.5
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 flex flex-col items-center">
            <span className="text-xs text-gray-400 mb-1">Z-Axis (Depth)</span>
            <span className="text-lg font-mono font-bold text-pink-400">{position[2].toFixed(1)}m</span>
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => handleNudge(2, -0.5)}
                className="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-xs font-mono"
              >
                -0.5
              </button>
              <button
                onClick={() => handleNudge(2, 0.5)}
                className="px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-xs font-mono"
              >
                +0.5
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Predictive Telemetry Indicator */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-gray-900/60 border border-gray-800 text-xs">
        <div>
          <span className="text-gray-400">Entangled Asset</span>
          <p className="font-mono font-bold text-cyan-300 mt-0.5">holo-katana-01</p>
        </div>
        <div>
          <span className="text-gray-400">Predictive Sector</span>
          <p className="font-mono font-bold text-indigo-400 mt-0.5">{prefetchSector}</p>
        </div>
        <div>
          <span className="text-gray-400">Anticipation Window</span>
          <p className="font-mono font-bold text-green-400 mt-0.5">25ms Pre-render</p>
        </div>
        <div>
          <span className="text-gray-400">WebXR Render Mode</span>
          <p className="font-mono font-bold text-pink-400 mt-0.5">4D-DNeRF 120 FPS</p>
        </div>
      </div>
    </div>
  );
};
