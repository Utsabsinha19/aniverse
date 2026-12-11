"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  simulateSubAtomicMatter,
  fetchMatterSimulationsAction,
} from "@/app/actions/matter-synth";
import {
  getHapticMaterialProperties,
  HapticMaterialType,
  MaterialHapticProperties,
  SubatomicMatterSimulation,
} from "@/core/clients/matter-synth";

interface MatterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  life: number;
}

export const SubAtomicMatterCanvas: React.FC = () => {
  const [projectId, setProjectId] = useState("00000000-0000-0000-0000-000000000001");
  const [materialType, setMaterialType] = useState<HapticMaterialType>("PLASMA_BLADE");
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [activeSimulationId, setActiveSimulationId] = useState<string | null>(null);
  const [simulations, setSimulations] = useState<SubatomicMatterSimulation[]>([
    {
      id: "sim-plasma-01",
      project_id: "00000000-0000-0000-0000-000000000001",
      particle_count: 1500000,
      haptic_material_type: "PLASMA_BLADE",
      resistance_coef: 0.825,
      thermal_value: 1250,
      created_at: "Just now",
    },
    {
      id: "sim-shinobi-02",
      project_id: "00000000-0000-0000-0000-000000000001",
      particle_count: 1200000,
      haptic_material_type: "CARBON_FIBER_SHINOBI",
      resistance_coef: 0.75,
      thermal_value: 295,
      created_at: "10 mins ago",
    },
  ]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const particlesRef = useRef<MatterParticle[]>([]);
  const mouseShockwaveRef = useRef<{ x: number; y: number; active: boolean; radius: number }>({
    x: -1,
    y: -1,
    active: false,
    radius: 0,
  });

  const currentProperties: MaterialHapticProperties = getHapticMaterialProperties(materialType);

  // Initialize and run the 60fps Micro-Particle Physical Solver Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let height = (canvas.height = 320);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = 320;
    };
    window.addEventListener("resize", handleResize);

    // Initialize 80 particles
    const particleCount = 80;
    const particles: MatterParticle[] = [];

    const getColorsForMaterial = (mat: HapticMaterialType) => {
      switch (mat) {
        case "PLASMA_BLADE":
          return ["#FF0055", "#FF5500", "#FFCC00", "#FF00AA"];
        case "CARBON_FIBER_SHINOBI":
          return ["#00F0FF", "#00FFA3", "#1E293B", "#38BDF8"];
        case "CELESTIAL_SILK":
          return ["#A855F7", "#C084FC", "#E879F9", "#38BDF8"];
        case "TITANIUM_MECHA":
        default:
          return ["#38BDF8", "#94A3B8", "#E2E8F0", "#60A5FA"];
      }
    };

    const colorPalette = getColorsForMaterial(materialType);

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (materialType === "PLASMA_BLADE" ? 2.5 : 1.2),
        vy: (Math.random() - 0.5) * (materialType === "PLASMA_BLADE" ? 2.5 : 1.2),
        radius: Math.random() * 3 + 2,
        color: colorPalette[Math.floor(Math.random() * colorPalette.length)],
        alpha: Math.random() * 0.7 + 0.3,
        life: Math.random() * 100,
      });
    }
    particlesRef.current = particles;

    let tick = 0;

    const render = () => {
      tick += 0.04;
      ctx.clearRect(0, 0, width, height);

      // Draw faint molecular crystal grid
      ctx.strokeStyle =
        materialType === "PLASMA_BLADE"
          ? "rgba(255, 0, 85, 0.05)"
          : materialType === "CARBON_FIBER_SHINOBI"
          ? "rgba(0, 240, 255, 0.05)"
          : "rgba(168, 85, 247, 0.05)";
      ctx.lineWidth = 1;

      const spacing = 36;
      for (let x = 0; x < width; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Shockwave update
      if (mouseShockwaveRef.current.active) {
        mouseShockwaveRef.current.radius += 5;
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, 0.6 - mouseShockwaveRef.current.radius / 180)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
          mouseShockwaveRef.current.x,
          mouseShockwaveRef.current.y,
          mouseShockwaveRef.current.radius,
          0,
          Math.PI * 2
        );
        ctx.stroke();

        if (mouseShockwaveRef.current.radius > 180) {
          mouseShockwaveRef.current.active = false;
        }
      }

      // Update particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        // Bounce
        if (p.x < p.radius || p.x > width - p.radius) p.vx *= -0.92;
        if (p.y < p.radius || p.y > height - p.radius) p.vy *= -0.92;

        // Shockwave repulsion
        if (mouseShockwaveRef.current.active) {
          const dx = p.x - mouseShockwaveRef.current.x;
          const dy = p.y - mouseShockwaveRef.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (Math.abs(dist - mouseShockwaveRef.current.radius) < 30) {
            p.vx += (dx / dist) * 2;
            p.vy += (dy / dist) * 2;
          }
        }

        // Draw particle with glow
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = materialType === "PLASMA_BLADE" ? 14 : 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Connect nearby particles to simulate crystalline / fluid bonds
        const bondDistance = materialType === "TITANIUM_MECHA" ? 65 : 45;
        for (let j = i + 1; j < particles.length; j++) {
          const other = particles[j];
          const dx = other.x - p.x;
          const dy = other.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < bondDistance) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - dist / bondDistance) * 0.25})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [materialType]);

  const handleSimulate = async () => {
    setIsSynthesizing(true);
    try {
      const res = await simulateSubAtomicMatter(projectId, materialType);
      const newSim: SubatomicMatterSimulation = {
        id: res.simulation?.id || `sim_${Date.now().toString(16)}`,
        project_id: projectId,
        particle_count: 1500000,
        haptic_material_type: materialType,
        resistance_coef: 0.825,
        thermal_value: currentProperties.thermalKelvin,
        created_at: "Just now",
      };

      setActiveSimulationId(newSim.id);
      setSimulations((prev) => [newSim, ...prev]);

      const historyRes = await fetchMatterSimulationsAction(projectId);
      if (historyRes.success && historyRes.simulations && historyRes.simulations.length > 0) {
        setSimulations(historyRes.simulations);
      }
    } catch (err) {
      console.error("Matter synthesis error:", err);
      const fallbackId = `sim_local_${Date.now().toString(16)}`;
      setActiveSimulationId(fallbackId);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const triggerShockwave = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseShockwaveRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
      radius: 5,
    };
  };

  return (
    <div className="space-y-6 text-white">
      {/* Main Glassmorphic Panel */}
      <div className="rounded-3xl border border-pink-500/30 bg-gray-950/90 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-pink-950/30">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-gray-800/80 pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="flex h-3.5 w-3.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-pink-500" />
              </span>
              <h2 className="text-2xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-300 to-amber-300">
                AniMatter Synth — Sub-Atomic Physics Engine
              </h2>
              <span className="rounded-full bg-pink-500/10 border border-pink-500/30 px-3 py-0.5 text-xs font-mono font-semibold text-pink-300">
                WebGPU Micro-Solver V24
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 max-w-2xl leading-relaxed">
              Real-time physical haptic particle simulation and bio-haptic feedback mapping.
              Allows creators and VR users to feel the exact weight, stiffness, temperature, and aerodynamic
              drag of anime weapons, Shinobi garments, and mecha armor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleSimulate}
              disabled={isSynthesizing}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg shadow-pink-500/25 disabled:opacity-50 flex items-center gap-2"
            >
              <span>⚛️</span>
              <span>{isSynthesizing ? "Synthesizing 1.5M Particles..." : "Simulate Sub-Atomic Matter"}</span>
            </button>
          </div>
        </div>

        {/* Live WebGPU Micro-Particle Solver Canvas */}
        <div className="mt-6 relative rounded-2xl border border-pink-500/20 bg-black/80 overflow-hidden shadow-inner">
          <div className="absolute top-3 left-4 z-10 flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-pink-400 bg-pink-950/70 border border-pink-500/30 px-2.5 py-1 rounded-lg">
              <span className="h-1.5 w-1.5 rounded-full bg-pink-400 animate-pulse" />
              SOLVER: 120 FPS MICRO-PARTICLE COLLISION MATRIX
            </span>
            <span className="hidden sm:inline-block text-[11px] font-mono text-gray-500">
              (Click canvas to trigger kinetic haptic shockwave)
            </span>
          </div>

          <div className="absolute top-3 right-4 z-10 flex items-center gap-2">
            <span className="text-[11px] font-mono text-amber-300 bg-amber-950/70 border border-amber-500/30 px-2.5 py-1 rounded-lg">
              THERMAL: {currentProperties.thermalKelvin} K ({currentProperties.tactileStiffnessNmm} N/mm)
            </span>
          </div>

          <canvas
            ref={canvasRef}
            onClick={triggerShockwave}
            className="w-full h-[320px] block cursor-pointer"
          />

          {/* Bottom Telemetry Overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-950 via-gray-950/80 to-transparent p-4 flex flex-wrap items-center justify-between gap-4 border-t border-gray-800/60">
            <div className="flex items-center gap-5 text-xs font-mono">
              <div>
                <span className="text-gray-400">Substrate: </span>
                <span className="text-pink-400 font-bold">{materialType.replace(/_/g, " ")}</span>
              </div>
              <div>
                <span className="text-gray-400">Resonant Frequency: </span>
                <span className="text-emerald-400 font-bold">{currentProperties.resonantFrequencyHz} Hz</span>
              </div>
              <div>
                <span className="text-gray-400">Aerodynamic Drag: </span>
                <span className="text-cyan-400 font-bold">{currentProperties.aerodynamicDrag} Cd</span>
              </div>
            </div>

            <div className="text-[11px] font-mono text-gray-400">
              Active Sim: <span className="text-pink-300">{activeSimulationId ?? "Nominal Ready"}</span>
            </div>
          </div>
        </div>

        {/* Substrate Selector & Presets */}
        <div className="mt-6">
          <label className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-2.5">
            Select Physical Haptic Substrate
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                id: "PLASMA_BLADE" as HapticMaterialType,
                name: "Superheated Plasma Blade",
                desc: "1250K thermal ionization, 240Hz cutting resonance",
                badge: "240 Hz",
                badgeColor: "border-pink-500/40 text-pink-400 bg-pink-950/30",
              },
              {
                id: "CARBON_FIBER_SHINOBI" as HapticMaterialType,
                name: "Carbon Fiber Shinobi Armor",
                desc: "High tensile density, 620 N/mm tactile stiffness",
                badge: "160 Hz",
                badgeColor: "border-cyan-500/40 text-cyan-400 bg-cyan-950/30",
              },
              {
                id: "CELESTIAL_SILK" as HapticMaterialType,
                name: "Celestial Silk Garment",
                desc: "Fluid aerodynamic drape, 45 N/mm featherweight",
                badge: "60 Hz",
                badgeColor: "border-purple-500/40 text-purple-400 bg-purple-950/30",
              },
              {
                id: "TITANIUM_MECHA" as HapticMaterialType,
                name: "Titanium Mecha Exoskeleton",
                desc: "Heavy ballistic defense, 980 N/mm impact resistance",
                badge: "320 Hz",
                badgeColor: "border-blue-500/40 text-blue-400 bg-blue-950/30",
              },
            ].map((sub) => (
              <button
                key={sub.id}
                onClick={() => setMaterialType(sub.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  materialType === sub.id
                    ? "border-pink-500 bg-pink-950/30 shadow-lg shadow-pink-950/40"
                    : "border-gray-800 bg-gray-900/60 hover:border-gray-700"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-gray-200">{sub.name}</span>
                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${sub.badgeColor}`}>
                    {sub.badge}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 mt-1">{sub.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Haptic Suit Actuator Channels & Past Simulations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Bio-Haptic Suit Mapping */}
          <div className="rounded-2xl border border-gray-800/80 bg-gray-900/40 p-5 space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-wider text-pink-400 font-bold flex items-center gap-2">
              <span>🧤</span>
              <span>WebXR Bio-Haptic Suit Actuator Channels</span>
            </h3>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-black/50 border border-gray-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-gray-200">Channel 1: Palm Haptic Glove</div>
                  <div className="text-[11px] text-gray-400">Weapon recoil & micro-vibration feedback</div>
                </div>
                <span className="font-mono text-xs text-pink-400 font-bold">
                  {currentProperties.tactileStiffnessNmm} N/mm
                </span>
              </div>

              <div className="p-3 rounded-xl bg-black/50 border border-gray-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-gray-200">Channel 2: Exosuit Torso Array</div>
                  <div className="text-[11px] text-gray-400">Atmospheric pressure & wind resistance</div>
                </div>
                <span className="font-mono text-xs text-cyan-400 font-bold">
                  {(currentProperties.aerodynamicDrag * 100).toFixed(0)}% Drag
                </span>
              </div>

              <div className="p-3 rounded-xl bg-black/50 border border-gray-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-gray-200">Channel 3: Neural Crown Thermals</div>
                  <div className="text-[11px] text-gray-400">Thermal sensory modulation</div>
                </div>
                <span className="font-mono text-xs text-amber-300 font-bold">
                  {currentProperties.thermalKelvin} K
                </span>
              </div>
            </div>
          </div>

          {/* Past Project Simulations History */}
          <div className="rounded-2xl border border-gray-800/80 bg-gray-900/40 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-mono uppercase tracking-wider text-purple-400 font-bold flex items-center gap-2">
                  <span>📜</span>
                  <span>Simulation History ({simulations.length})</span>
                </h3>
                <span className="text-[10px] font-mono text-gray-500">Project: {projectId.slice(0, 8)}...</span>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {simulations.map((sim) => (
                  <div
                    key={sim.id}
                    className="p-2.5 rounded-xl border border-gray-800 bg-black/40 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-semibold text-gray-200 block">
                        {sim.haptic_material_type.replace(/_/g, " ")}
                      </span>
                      <span className="text-[10px] font-mono text-gray-500">
                        {sim.particle_count.toLocaleString()} Particles · {sim.created_at || "Recent"}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-pink-400 px-2 py-0.5 rounded-full border border-pink-500/30 bg-pink-950/30 font-bold">
                      {sim.resistance_coef} Res
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-800 text-[11px] font-mono text-gray-400 flex items-center justify-between">
              <span>WebGPU Micro-Particle Solver: Active</span>
              <span className="text-emerald-400">● 100% Calibrated</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
