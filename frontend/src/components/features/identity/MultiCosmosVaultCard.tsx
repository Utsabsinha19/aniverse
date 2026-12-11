"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  createMultiCosmosVaultAction,
  fetchMultiCosmosVaultAction,
} from "@/app/actions/multi-cosmos-vault";
import {
  verifyAntiProbingShield,
  PrivacyTier,
  AntiProbingShieldStatus,
} from "@/core/clients/multi-cosmos-vault";

export const MultiCosmosVaultCard: React.FC = () => {
  const [privacyTier, setPrivacyTier] = useState<PrivacyTier>("QUANTUM_ENCRYPTED");
  const [isGenerating, setIsGenerating] = useState(false);
  const [vaultId, setVaultId] = useState<string | null>(null);
  const [shieldStatus, setShieldStatus] = useState<AntiProbingShieldStatus>({
    shieldActive: true,
    latticeEncryptionTier: "Kyber-1024 / Dilithium Post-Quantum Hybrid",
    preventedProbingAttempts: 142,
    integrityScore: 0.9999,
  });
  const [zkHash, setZkHash] = useState<string>("zk_lattice_1727710000_alpha99_pq82k");
  const [copiedHash, setCopiedHash] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Holographic Post-Quantum Lattice Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 700);
    let height = (canvas.height = 240);

    const handleResize = () => {
      if (!canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = 240;
    };
    window.addEventListener("resize", handleResize);

    let angleX = 0;
    let angleY = 0;

    // 3D Lattice points
    const latticePoints: { x: number; y: number; z: number }[] = [];
    const dim = 4;
    const spacing = 45;

    for (let x = -dim; x <= dim; x += 2) {
      for (let y = -dim; y <= dim; y += 2) {
        for (let z = -dim; z <= dim; z += 2) {
          latticePoints.push({
            x: x * spacing,
            y: y * spacing,
            z: z * spacing,
          });
        }
      }
    }

    const render = () => {
      angleX += 0.008;
      angleY += 0.012;

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const fov = 300;

      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      // Project and draw lattice nodes
      const projected = latticePoints.map((pt) => {
        // Rotate around Y
        let x1 = pt.x * cosY + pt.z * sinY;
        let z1 = -pt.x * sinY + pt.z * cosY;

        // Rotate around X
        let y2 = pt.y * cosX - z1 * sinX;
        let z2 = pt.y * sinX + z1 * cosX + 380;

        const scale = fov / z2;
        return {
          px: cx + x1 * scale,
          py: cy + y2 * scale,
          scale,
          z: z2,
        };
      });

      // Draw lattice connections
      ctx.strokeStyle = "rgba(168, 85, 247, 0.12)";
      ctx.lineWidth = 1;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].px - projected[j].px;
          const dy = projected[i].py - projected[j].py;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 42) {
            ctx.beginPath();
            ctx.moveTo(projected[i].px, projected[i].py);
            ctx.lineTo(projected[j].px, projected[j].py);
            ctx.stroke();
          }
        }
      }

      // Draw points with purple/cyan glow
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const r = Math.max(1.2, 2.5 * p.scale);
        ctx.fillStyle = i % 2 === 0 ? "#C084FC" : "#38BDF8";
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.px, p.py, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  const handleGenerateProof = async () => {
    setIsGenerating(true);
    try {
      const fd = new FormData();
      fd.append("privacyTier", privacyTier);

      const res = await createMultiCosmosVaultAction(fd);
      if (res.success && res.vault) {
        setVaultId(res.vault.id);
        setZkHash(res.vault.zk_brainwave_hash);
        if (res.shieldStatus) {
          setShieldStatus(res.shieldStatus);
        } else {
          setShieldStatus(verifyAntiProbingShield(res.vault.zk_brainwave_hash));
        }
      } else {
        const localHash = `zk_lattice_${Date.now()}_local_preview`;
        setVaultId(`vault_local_${Date.now().toString(16)}`);
        setZkHash(localHash);
        setShieldStatus(verifyAntiProbingShield(localHash));
      }
    } catch (err) {
      console.error("Multi-cosmos vault error:", err);
      const localHash = `zk_lattice_${Date.now()}_local_preview`;
      setVaultId(`vault_local_${Date.now().toString(16)}`);
      setZkHash(localHash);
      setShieldStatus(verifyAntiProbingShield(localHash));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCheckExisting = async () => {
    try {
      const res = await fetchMultiCosmosVaultAction();
      if (res.success && res.vault) {
        setVaultId(res.vault.id);
        setZkHash(res.vault.zk_brainwave_hash);
        if (res.shieldStatus) {
          setShieldStatus(res.shieldStatus);
        }
      }
    } catch (err) {
      console.error("Error fetching vault:", err);
    }
  };

  const copyHash = () => {
    navigator.clipboard.writeText(zkHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2500);
  };

  return (
    <div className="space-y-8 text-white">
      {/* Top Banner */}
      <div className="rounded-3xl border border-purple-500/30 bg-gradient-to-br from-gray-950 via-gray-900 to-black p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-purple-950/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-gray-800 pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="flex h-3.5 w-3.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-purple-500" />
              </span>
              <h2 className="text-2xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-cyan-400">
                AniIdentity Multi-Cosmos Quantum Vault
              </h2>
              <span className="rounded-full bg-purple-500/10 border border-purple-500/30 px-3 py-0.5 text-xs font-mono font-semibold text-purple-300">
                Post-Quantum ZK Lattice V24
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 max-w-3xl leading-relaxed">
              Secures user BCI brainwave patterns, digital memories, and cross-franchise financial assets
              using post-quantum lattice zero-knowledge cryptography. Features an active anti-probing neural shield
              guaranteeing zero adversarial telemetry extraction.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleCheckExisting}
              className="px-4 py-2.5 rounded-xl border border-purple-500/40 hover:bg-purple-500/10 text-purple-300 text-xs font-semibold tracking-wide transition-all"
            >
              Check Existing Anchor
            </button>
            <button
              onClick={handleGenerateProof}
              disabled={isGenerating}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg shadow-purple-500/25 disabled:opacity-50 flex items-center gap-2"
            >
              <span>🔐</span>
              <span>{isGenerating ? "Synthesizing Lattice..." : "Anchor Quantum Vault"}</span>
            </button>
          </div>
        </div>

        {/* Holographic 3D Lattice Geometry Canvas */}
        <div className="mt-6 relative rounded-2xl border border-purple-500/20 bg-black/80 overflow-hidden shadow-inner">
          <div className="absolute top-3 left-4 z-10 flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-purple-400 bg-purple-950/70 border border-purple-500/30 px-2.5 py-1 rounded-lg">
              <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-pulse" />
              LATTICE TOPOLOGY: KYBER-1024 HYPER-TORUS
            </span>
          </div>

          <div className="absolute top-3 right-4 z-10 flex items-center gap-2">
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/70 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
              SHIELD INTEGRITY: {(shieldStatus.integrityScore * 100).toFixed(2)}%
            </span>
          </div>

          <canvas ref={canvasRef} className="w-full h-[240px] block" />

          {/* Bottom Telemetry Bar */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-950 via-gray-950/80 to-transparent p-4 flex flex-wrap items-center justify-between gap-4 border-t border-gray-800/60">
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-gray-400">
                Algorithm: <strong className="text-purple-300">Kyber-1024 + Dilithium</strong>
              </span>
              <span className="text-gray-400">
                Neutralized Probes: <strong className="text-emerald-400">{shieldStatus.preventedProbingAttempts}</strong>
              </span>
            </div>

            <div className="text-[11px] font-mono text-gray-400 truncate max-w-[280px]">
              Vault: <span className="text-purple-300">{vaultId ?? "Awaiting Anchor"}</span>
            </div>
          </div>
        </div>

        {/* Privacy Tier Selector Cards */}
        <div className="mt-6">
          <label className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-2.5">
            Select Quantum Privacy Tier
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: "QUANTUM_ENCRYPTED" as PrivacyTier,
                name: "Kyber-1024 Quantum Encrypted",
                desc: "NIST Round 3 Post-Quantum Lattice standard with 256-bit quantum attack resistance.",
                badge: "POST QUANTUM",
                badgeColor: "border-purple-500/40 text-purple-300 bg-purple-950/30",
              },
              {
                id: "ZERO_KNOWLEDGE_ISOLATED" as PrivacyTier,
                name: "Zero-Knowledge Neural Isolated",
                desc: "Complete mathematical persona isolation. Zero telemetry leaves edge client enclave.",
                badge: "ZK ENCLAVE",
                badgeColor: "border-cyan-500/40 text-cyan-300 bg-cyan-950/30",
              },
              {
                id: "MULTIVERSE_SOVEREIGN" as PrivacyTier,
                name: "Multiverse Sovereign Inter-Cosmos",
                desc: "Federated cross-reality identity bridging Cosmos-Alpha, Cosmos-Beta, and Spatial WebXR.",
                badge: "INTER COSMOS",
                badgeColor: "border-emerald-500/40 text-emerald-300 bg-emerald-950/30",
              },
            ].map((tier) => (
              <button
                key={tier.id}
                onClick={() => setPrivacyTier(tier.id)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  privacyTier === tier.id
                    ? "border-purple-500 bg-purple-950/30 shadow-lg shadow-purple-950/40"
                    : "border-gray-800 bg-gray-900/60 hover:border-gray-700"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-gray-200">{tier.name}</span>
                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border ${tier.badgeColor}`}>
                    {tier.badge}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 leading-relaxed">{tier.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ZK Cryptographic Hash & Multi-Cosmos Federation Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ZK Brainwave Hash Terminal */}
        <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-wider text-purple-400 font-bold flex items-center gap-2">
              <span>🧬</span>
              <span>Zero-Knowledge Persona Hash</span>
            </h3>
            <button
              onClick={copyHash}
              className="text-xs font-mono text-purple-300 hover:text-white px-2.5 py-1 rounded-lg border border-purple-500/30 bg-purple-950/30 transition-all"
            >
              {copiedHash ? "✓ Copied!" : "Copy Hash"}
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-black/60 border border-gray-800 font-mono text-xs text-purple-300 break-all select-all">
            {zkHash}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-mono">
            <div className="p-2 rounded-lg bg-gray-900/60 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Alpha (α)</span>
              <span className="text-cyan-400 font-bold">10.5 Hz</span>
            </div>
            <div className="p-2 rounded-lg bg-gray-900/60 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Beta (β)</span>
              <span className="text-emerald-400 font-bold">18.2 Hz</span>
            </div>
            <div className="p-2 rounded-lg bg-gray-900/60 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Theta (θ)</span>
              <span className="text-purple-400 font-bold">6.1 Hz</span>
            </div>
            <div className="p-2 rounded-lg bg-gray-900/60 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Gamma (γ)</span>
              <span className="text-pink-400 font-bold">38.5 Hz</span>
            </div>
          </div>
        </div>

        {/* Multi-Cosmos Federation Sync Status */}
        <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6 backdrop-blur-xl space-y-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold flex items-center gap-2">
            <span>🌌</span>
            <span>Multi-Cosmos Federation Node Sync</span>
          </h3>

          <div className="space-y-2.5 font-mono text-xs">
            <div className="p-3 rounded-xl border border-gray-800 bg-black/50 flex items-center justify-between">
              <div>
                <div className="text-gray-200 font-semibold">Cosmos-Alpha (Mainline Anime Realism)</div>
                <div className="text-[10px] text-gray-500">Synapse Anchor: Synced with 14,280 co-creators</div>
              </div>
              <span className="text-emerald-400 text-xs font-bold">● ONLINE</span>
            </div>

            <div className="p-3 rounded-xl border border-gray-800 bg-black/50 flex items-center justify-between">
              <div>
                <div className="text-gray-200 font-semibold">Cosmos-Beta (Divergent Timeline Mesh)</div>
                <div className="text-[10px] text-gray-500">Multiverse Timelines: 12 Forks active</div>
              </div>
              <span className="text-cyan-400 text-xs font-bold">● BRIDGED</span>
            </div>

            <div className="p-3 rounded-xl border border-gray-800 bg-black/50 flex items-center justify-between">
              <div>
                <div className="text-gray-200 font-semibold">Ethereal WebXR Holodeck Realm</div>
                <div className="text-[10px] text-gray-500">Direct BCI telemetry encrypted</div>
              </div>
              <span className="text-purple-400 text-xs font-bold">● ENCRYPTED</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
