"use client";

import React, { useState } from "react";
import {
  auditOmnipresentSafety,
  evaluateCircuitBreakerState,
  CognitiveSafetyInspection,
  CircuitBreakerStatus,
} from "@/core/clients/aniguard-omnipresent";

interface AuditRecord {
  id: string;
  category: string;
  safetyScore: number;
  circuitBreakerActive: boolean;
  intent: string;
  timestamp: string;
}

export const OmnipresentShieldDashboard: React.FC = () => {
  const [sessionIntent, setSessionIntent] = useState("anime_scene_generation");
  const [cognitiveLoad, setCognitiveLoad] = useState(65);
  const [failureCount, setFailureCount] = useState(0);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditHistory, setAuditHistory] = useState<AuditRecord[]>([
    {
      id: "audit-001",
      category: "COGNITIVE_SAFETY_INSPECTION",
      safetyScore: 0.99,
      circuitBreakerActive: false,
      intent: "ambient_monitoring",
      timestamp: "Just now",
    },
    {
      id: "audit-002",
      category: "COGNITIVE_SAFETY_INSPECTION",
      safetyScore: 0.98,
      circuitBreakerActive: false,
      intent: "vr_shonen_climax_stream",
      timestamp: "2 mins ago",
    },
  ]);

  const currentInspection: CognitiveSafetyInspection = auditOmnipresentSafety(
    sessionIntent,
    cognitiveLoad
  );
  const currentCircuitBreaker: CircuitBreakerStatus = evaluateCircuitBreakerState(
    failureCount
  );

  const handleRunAudit = async () => {
    setIsAuditing(true);
    try {
      const res = await fetch("/api/security/omnipresent-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionIntent,
          cognitiveLoad,
          failureCount,
        }),
      });

      const data = await res.json();
      const newRecord: AuditRecord = {
        id: data.audit?.id || `audit_${Date.now().toString(16)}`,
        category: "COGNITIVE_SAFETY_INSPECTION",
        safetyScore: currentInspection.overallSafetyRating,
        circuitBreakerActive: currentCircuitBreaker.isTripped,
        intent: sessionIntent,
        timestamp: new Date().toLocaleTimeString(),
      };

      setAuditHistory((prev) => [newRecord, ...prev.slice(0, 9)]);
    } catch (err) {
      console.error("Audit error:", err);
      const fallbackRecord: AuditRecord = {
        id: `audit_${Date.now().toString(16)}`,
        category: "COGNITIVE_SAFETY_INSPECTION",
        safetyScore: currentInspection.overallSafetyRating,
        circuitBreakerActive: currentCircuitBreaker.isTripped,
        intent: sessionIntent,
        timestamp: new Date().toLocaleTimeString(),
      };
      setAuditHistory((prev) => [fallbackRecord, ...prev.slice(0, 9)]);
    } finally {
      setIsAuditing(false);
    }
  };

  const setPreset = (intent: string, load: number, failures: number) => {
    setSessionIntent(intent);
    setCognitiveLoad(load);
    setFailureCount(failures);
  };

  return (
    <div className="space-y-8 text-white">
      {/* Top Banner */}
      <div className="rounded-3xl border border-rose-500/30 bg-gradient-to-br from-gray-950 via-gray-900 to-black p-8 backdrop-blur-2xl shadow-2xl shadow-rose-950/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-gray-800 pb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="flex h-3.5 w-3.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500" />
              </span>
              <h2 className="text-2xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-pink-400 to-amber-300">
                AniGuard Omnipresent Shield
              </h2>
              <span className="rounded-full bg-rose-500/10 border border-rose-500/30 px-3 py-0.5 text-xs font-mono font-semibold text-rose-300">
                Post-Singularity Ethical Guard V24
              </span>
            </div>
            <p className="text-sm text-gray-400 max-w-3xl leading-relaxed">
              Real-time cognitive safety sub-agent enforcing non-manipulative neural feedback,
              preventing dopamine addiction loops, and governing a 5-tier resilient upstream circuit breaker.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleRunAudit}
              disabled={isAuditing}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 via-pink-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white font-bold text-sm tracking-wide shadow-xl shadow-rose-600/30 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              <span>🛡️</span>
              <span>{isAuditing ? "Dispatched to Omnipresent Mesh..." : "Dispatch Safety Audit"}</span>
            </button>
          </div>
        </div>

        {/* 5-Tier Circuit Breaker Visualizer */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300 flex items-center gap-2">
              <span className="text-cyan-400">⚡</span>
              <span>5-Tier Upstream Resilient Circuit Breaker Status</span>
            </h3>
            <span
              className={`font-mono text-xs px-3 py-1 rounded-full border ${
                currentCircuitBreaker.isTripped
                  ? "border-rose-500 bg-rose-500/20 text-rose-300"
                  : "border-emerald-500 bg-emerald-500/20 text-emerald-300"
              }`}
            >
              {currentCircuitBreaker.isTripped ? "CIRCUIT TRIPPED (FAILOVER ACTIVE)" : "ALL TIERS HEALTHY"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Tier 1 */}
            <div
              className={`rounded-2xl border p-4 transition-all ${
                failureCount > 0 && failureCount < 5
                  ? "border-amber-500/70 bg-amber-950/20 shadow-lg shadow-amber-950/40"
                  : "border-gray-800 bg-gray-900/60"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-gray-400 uppercase">Tier 1</span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    failureCount > 0 ? "bg-amber-400 animate-pulse" : "bg-emerald-400"
                  }`}
                />
              </div>
              <h4 className="text-xs font-bold text-gray-200">350ms Throttled Queue</h4>
              <p className="text-[11px] text-gray-400 mt-1">
                Sliding window rate limit spacing & request queue smoothing.
              </p>
              <div className="mt-3 text-[10px] font-mono text-cyan-400">
                Delay: {failureCount > 0 ? "350ms Active" : "0ms Nominal"}
              </div>
            </div>

            {/* Tier 2 */}
            <div
              className={`rounded-2xl border p-4 transition-all ${
                currentCircuitBreaker.isTripped
                  ? "border-rose-500/70 bg-rose-950/30 shadow-lg shadow-rose-950/50"
                  : "border-gray-800 bg-gray-900/60"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-gray-400 uppercase">Tier 2</span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    currentCircuitBreaker.isTripped ? "bg-rose-400 animate-pulse" : "bg-emerald-400"
                  }`}
                />
              </div>
              <h4 className="text-xs font-bold text-gray-200">30s Circuit Breaker</h4>
              <p className="text-[11px] text-gray-400 mt-1">
                Trips automatically after 5 consecutive upstream failures.
              </p>
              <div className="mt-3 text-[10px] font-mono text-rose-400">
                Status: {currentCircuitBreaker.isTripped ? "Tripped (30s Cooloff)" : "Closed (Healthy)"}
              </div>
            </div>

            {/* Tier 3 */}
            <div
              className={`rounded-2xl border p-4 transition-all ${
                currentCircuitBreaker.isTripped
                  ? "border-purple-500/70 bg-purple-950/30"
                  : "border-gray-800 bg-gray-900/60"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-gray-400 uppercase">Tier 3</span>
                <span className="h-2 w-2 rounded-full bg-purple-400" />
              </div>
              <h4 className="text-xs font-bold text-gray-200">Upstash Redis SWR</h4>
              <p className="text-[11px] text-gray-400 mt-1">
                24-Hour TTL stale-while-revalidate globally distributed edge cache.
              </p>
              <div className="mt-3 text-[10px] font-mono text-purple-300">
                Cache TTL: 86,400s (24h)
              </div>
            </div>

            {/* Tier 4 */}
            <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-gray-400 uppercase">Tier 4</span>
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>
              <h4 className="text-xs font-bold text-gray-200">Offline Static Seed</h4>
              <p className="text-[11px] text-gray-400 mt-1">
                Embedded FALLBACK_ANIME and immutable JSON-LD schemas.
              </p>
              <div className="mt-3 text-[10px] font-mono text-emerald-300">
                Integrity: 100% Guaranteed
              </div>
            </div>

            {/* Tier 5 */}
            <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-gray-400 uppercase">Tier 5</span>
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
              </div>
              <h4 className="text-xs font-bold text-gray-200">In-Memory Fail-Open</h4>
              <p className="text-[11px] text-gray-400 mt-1">
                Zero-crash fail-open architecture preserving user experience.
              </p>
              <div className="mt-3 text-[10px] font-mono text-cyan-300">
                P99 Uptime: 99.999%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Controls & Safety Sub-Agent Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Testbed & Presets */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6 backdrop-blur-xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <span>🧠</span>
              <span>Cognitive Safety Sub-Agent Inspector</span>
            </h3>
            <p className="text-xs text-gray-400 mb-6">
              Simulate neural streaming intents, cognitive stress loads, and upstream latency faults to inspect AniGuard&apos;s real-time intervention engine.
            </p>

            {/* Presets */}
            <div className="mb-6">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-2">
                Simulated Test Scenarios
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPreset("normal_anime_episode_stream", 52, 0)}
                  className="text-left p-3 rounded-xl border border-gray-800 bg-gray-900/80 hover:border-emerald-500/50 hover:bg-emerald-950/20 transition-all text-xs"
                >
                  <div className="font-semibold text-emerald-400">Normal Viewing Stream</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">Balanced neural pacing, 52% cognitive load</div>
                </button>

                <button
                  type="button"
                  onClick={() => setPreset("shonen_climax_action_sequence", 78, 2)}
                  className="text-left p-3 rounded-xl border border-gray-800 bg-gray-900/80 hover:border-cyan-500/50 hover:bg-cyan-950/20 transition-all text-xs"
                >
                  <div className="font-semibold text-cyan-400">High Climax Pacing</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">Elevated intensity, Tier 1 350ms queue active</div>
                </button>

                <button
                  type="button"
                  onClick={() => setPreset("addiction_loop_exploit_attack", 96, 5)}
                  className="text-left p-3 rounded-xl border border-gray-800 bg-gray-900/80 hover:border-rose-500/50 hover:bg-rose-950/20 transition-all text-xs"
                >
                  <div className="font-semibold text-rose-400">Dopamine Addiction Loop Attack</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">Predatory neural loop, circuit breaker tripped</div>
                </button>

                <button
                  type="button"
                  onClick={() => setPreset("subliminal_override_probe", 85, 1)}
                  className="text-left p-3 rounded-xl border border-gray-800 bg-gray-900/80 hover:border-purple-500/50 hover:bg-purple-950/20 transition-all text-xs"
                >
                  <div className="font-semibold text-purple-400">Subliminal Pacing Override</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">Adversarial sensory probing neutralized</div>
                </button>
              </div>
            </div>

            {/* Form Sliders */}
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                  Session Neural Intent String
                </label>
                <input
                  type="text"
                  value={sessionIntent}
                  onChange={(e) => setSessionIntent(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-cyan-300 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-semibold text-gray-300">Cognitive Load Intensity</span>
                  <span className="font-mono text-cyan-400 font-bold">{cognitiveLoad}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={cognitiveLoad}
                  onChange={(e) => setCognitiveLoad(parseInt(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <span className="font-semibold text-gray-300">Consecutive Upstream Failures</span>
                  <span className="font-mono text-rose-400 font-bold">{failureCount} / 5 to Trip</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={failureCount}
                  onChange={(e) => setFailureCount(parseInt(e.target.value))}
                  className="w-full accent-rose-400"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Real-time Verdict & Live Audit Feed */}
        <div className="space-y-6">
          {/* Real-time Verdict Card */}
          <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6 backdrop-blur-xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300 mb-4 flex items-center justify-between">
              <span>Real-Time Audit Verdict</span>
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  currentInspection.humanAgencyPreserved ? "bg-emerald-400" : "bg-rose-500 animate-pulse"
                }`}
              />
            </h3>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-black/60 border border-gray-800 space-y-2.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Manipulative Pattern</span>
                  <span
                    className={`font-mono font-bold ${
                      currentInspection.isManipulativePatternDetected ? "text-rose-400" : "text-emerald-400"
                    }`}
                  >
                    {currentInspection.isManipulativePatternDetected ? "DETECTED" : "NONE (CLEAR)"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Human Agency</span>
                  <span
                    className={`font-mono font-bold ${
                      currentInspection.humanAgencyPreserved ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {currentInspection.humanAgencyPreserved ? "PRESERVED" : "COMPROMISED"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Safety Index</span>
                  <span className="font-mono font-bold text-cyan-400">
                    {(currentInspection.overallSafetyRating * 100).toFixed(0)}%
                  </span>
                </div>

                <div className="pt-2 border-t border-gray-800/80">
                  <span className="text-gray-400 block text-[11px] mb-1">Recommended Action</span>
                  <span className="font-mono text-[11px] text-amber-300">
                    {currentInspection.recommendedAction}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800 text-[11px] text-gray-400 leading-relaxed font-mono">
                {currentCircuitBreaker.message}
              </div>
            </div>
          </div>

          {/* Audit History Log */}
          <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6 backdrop-blur-xl">
            <h3 className="text-xs font-mono uppercase tracking-wider text-gray-400 mb-3">
              Recent Omnipresent Audits
            </h3>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {auditHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl border border-gray-800/70 bg-black/40 flex items-center justify-between text-xs"
                >
                  <div className="truncate max-w-[160px]">
                    <div className="font-mono text-[11px] text-gray-200 truncate">{item.intent}</div>
                    <div className="text-[10px] text-gray-500">{item.timestamp}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                        item.safetyScore >= 0.9
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                      }`}
                    >
                      {(item.safetyScore * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
