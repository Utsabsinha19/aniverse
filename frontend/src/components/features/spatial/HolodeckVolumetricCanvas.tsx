"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  calculateVolumetricRasterizationLayout,
  calculateSpatialAudioAcoustics,
  SpatialAudioEmitter,
} from "@/core/clients/holodeck";

interface HolodeckVolumetricCanvasProps {
  projectId?: string;
  nerfWeightsUrl?: string;
}

export function HolodeckVolumetricCanvas({
  projectId = "project-eva-01",
  nerfWeightsUrl = "https://cdn.aniverse.io/holodeck/demo_scene.bin",
}: HolodeckVolumetricCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isFrozen, setIsFrozen] = useState<boolean>(false);
  const [cameraAngle, setCameraAngle] = useState<{ yaw: number; pitch: number }>({ yaw: 45, pitch: 15 });
  const [depthThreshold, setDepthThreshold] = useState<number>(0.65);
  const [emitterPos, setEmitterPos] = useState<[number, number, number]>([1.5, 1.2, -2.0]);
  const [fps, setFps] = useState<number>(120);
  const [activePreset, setActivePreset] = useState<"FRONT" | "CINEMATIC_LOW" | "BIRD_EYE" | "ORBIT">("FRONT");

  const layout = calculateVolumetricRasterizationLayout(125000);
  const acoustics = calculateSpatialAudioAcoustics([0, 1.6, 0], emitterPos);

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let rotation = cameraAngle.yaw;

    const render = () => {
      if (!isFrozen) {
        if (activePreset === "ORBIT") {
          rotation += 0.4;
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Dark sci-fi volumetric gradient background
      const grad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        20,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width / 1.5
      );
      grad.addColorStop(0, "#0e111a");
      grad.addColorStop(0.5, "#06070a");
      grad.addColorStop(1, "#020305");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw volumetric voxel cloud simulation
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const rad = (rotation * Math.PI) / 180;
      const pointCount = 180;

      for (let i = 0; i < pointCount; i++) {
        const u = (i / pointCount) * Math.PI * 4;
        const radius = 90 + Math.sin(u * 2 + rotation * 0.02) * 55;
        const x = centerX + Math.cos(u + rad) * radius;
        const y = centerY + Math.sin(u * 3) * (radius * 0.45) - cameraAngle.pitch * 1.5;
        const depth = 0.5 + Math.sin(u + rad) * 0.5;

        if (depth >= 1 - depthThreshold) {
          const alpha = Math.max(0.15, depth);
          const size = 2 + depth * 3.5;

          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fillStyle =
            i % 3 === 0
              ? `rgba(0, 240, 255, ${alpha})` // Cyan cyber tone
              : i % 3 === 1
              ? `rgba(255, 0, 128, ${alpha})` // Pink neon
              : `rgba(168, 85, 247, ${alpha})`; // Purple
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = size * 2;
          ctx.fill();
        }
      }

      // Draw spatial audio emitter node
      const emitterScreenX = centerX + emitterPos[0] * 70;
      const emitterScreenY = centerY - emitterPos[1] * 35;
      ctx.beginPath();
      ctx.arc(emitterScreenX, emitterScreenY, 6 + Math.sin(Date.now() * 0.006) * 2, 0, Math.PI * 2);
      ctx.fillStyle = "#10b981"; // Emerald emitter
      ctx.shadowColor = "#10b981";
      ctx.shadowBlur = 12;
      ctx.fill();

      // Draw emitter audio wave rings
      ctx.beginPath();
      const ringRadius = 15 + ((Date.now() / 15) % 40);
      ctx.arc(emitterScreenX, emitterScreenY, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(16, 185, 129, ${Math.max(0, 1 - ringRadius / 40)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.shadowBlur = 0;
      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [cameraAngle, depthThreshold, isFrozen, activePreset, emitterPos]);

  const applyPreset = (preset: "FRONT" | "CINEMATIC_LOW" | "BIRD_EYE" | "ORBIT") => {
    setActivePreset(preset);
    if (preset === "FRONT") setCameraAngle({ yaw: 0, pitch: 0 });
    if (preset === "CINEMATIC_LOW") setCameraAngle({ yaw: 25, pitch: -20 });
    if (preset === "BIRD_EYE") setCameraAngle({ yaw: 0, pitch: 60 });
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-xl p-6 shadow-2xl text-white">
      {/* Header telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500">
              AniHolodeck 4K — 4D-DNeRF Volumetric Stage
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            WebGPU Volumetric Stream • Scene ID: {projectId}
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-slate-400">FPS: </span>
            <span className="text-emerald-400 font-bold">{fps}</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-slate-400">Voxels: </span>
            <span className="text-cyan-400 font-bold">{layout.voxelCount.toLocaleString()}</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
            <span className="text-slate-400">VRAM: </span>
            <span className="text-pink-400 font-bold">{(layout.byteLength / 1024 / 1024).toFixed(1)} MB</span>
          </div>
        </div>
      </div>

      {/* Main Canvas Viewport */}
      <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-white/10 shadow-inner bg-black">
        <canvas
          ref={canvasRef}
          width={960}
          height={540}
          className="w-full h-full object-contain cursor-grab active:cursor-grabbing"
        />

        {/* Spatial Acoustic Overlay HUD */}
        <div className="absolute top-4 left-4 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 p-3 text-xs font-mono space-y-1">
          <div className="text-emerald-400 font-bold flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Binaural 3D Audio HUD
          </div>
          <div className="text-slate-300">Distance: {acoustics.distance}m</div>
          <div className="text-slate-300">Attenuation: {(acoustics.attenuatedGain * 100).toFixed(0)}%</div>
          <div className="text-slate-300">Pan: {acoustics.panStereo > 0 ? `R +${acoustics.panStereo}` : acoustics.panStereo < 0 ? `L ${acoustics.panStereo}` : "C 0.0"}</div>
          <div className="text-slate-300">Reverb Send: {(acoustics.reverbSendLevel * 100).toFixed(0)}%</div>
        </div>

        {/* Playback & Freeze Floating Overlay */}
        <div className="absolute bottom-4 right-4 flex items-center gap-2">
          <button
            onClick={() => setIsFrozen(!isFrozen)}
            className={`px-4 py-2 rounded-lg font-medium text-xs backdrop-blur-md transition-all border ${
              isFrozen
                ? "bg-pink-600/80 border-pink-400 text-white shadow-lg shadow-pink-500/30"
                : "bg-white/10 border-white/20 text-slate-200 hover:bg-white/20"
            }`}
          >
            {isFrozen ? "▶ RESUME STREAM" : "⏸ FREEZE 4D SLICE"}
          </button>
        </div>
      </div>

      {/* Controls & Waypoint presets */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        {/* Presets */}
        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2">
          <div className="font-semibold text-slate-300">Spatial Camera Waypoints</div>
          <div className="grid grid-cols-2 gap-2">
            {(["FRONT", "CINEMATIC_LOW", "BIRD_EYE", "ORBIT"] as const).map((p) => (
              <button
                key={p}
                onClick={() => applyPreset(p)}
                className={`py-1.5 px-2 rounded-md font-medium border transition-colors ${
                  activePreset === p
                    ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                    : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Depth / Radiance Sliders */}
        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-3">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-slate-300">NeRF Density Threshold</span>
            <span className="font-mono text-cyan-400">{(depthThreshold * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.05"
            value={depthThreshold}
            onChange={(e) => setDepthThreshold(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 h-1.5 rounded bg-white/10 cursor-pointer"
          />
        </div>

        {/* Audio Emitter Coordinates */}
        <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2">
          <div className="font-semibold text-slate-300">3D Audio Emitter Position</div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEmitterPos([emitterPos[0] - 0.5, emitterPos[1], emitterPos[2]])}
              className="flex-1 py-1 bg-white/5 border border-white/10 rounded hover:bg-white/10"
            >
              Pan L
            </button>
            <button
              onClick={() => setEmitterPos([0, 1.2, -2])}
              className="flex-1 py-1 bg-white/5 border border-white/10 rounded hover:bg-white/10"
            >
              Center
            </button>
            <button
              onClick={() => setEmitterPos([emitterPos[0] + 0.5, emitterPos[1], emitterPos[2]])}
              className="flex-1 py-1 bg-white/5 border border-white/10 rounded hover:bg-white/10"
            >
              Pan R
            </button>
          </div>
          <div className="text-[11px] text-slate-400 text-center font-mono">
            [X: {emitterPos[0].toFixed(1)}, Y: {emitterPos[1].toFixed(1)}, Z: {emitterPos[2].toFixed(1)}]
          </div>
        </div>
      </div>
    </div>
  );
}
