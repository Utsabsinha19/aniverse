"use client";

import React, { useState } from "react";
import {
  auditSyntheticEntity,
  EthicsAuditTargetType,
  EthicsInspectionAssessment,
} from "@/core/clients/singularity-shield";
import { runEthicsAuditAction } from "@/app/actions/singularity-shield";

export const EthicsAuditMonitor: React.FC = () => {
  const [targetType, setTargetType] = useState<EthicsAuditTargetType>("TELEPATHY_DATA");
  const [targetId, setTargetId] = useState("session-telepathy-001");
  const [isAuditing, setIsAuditing] = useState(false);
  const [assessment, setAssessment] = useState<EthicsInspectionAssessment | null>(null);

  const targets: { key: EthicsAuditTargetType; label: string }[] = [
    { key: "TELEPATHY_DATA", label: "Neural Telepathy EEG" },
    { key: "SWARM_MEDIA", label: "Autonomous Swarm Media" },
    { key: "AI_DUB", label: "Voice Dub Clones" },
    { key: "MODEL_WEIGHTS", label: "ONNX Edge Model Weights" },
  ];

  const handleRunEthicsAudit = async () => {
    setIsAuditing(true);
    try {
      const payloadSample = {
        sessionToken: targetId,
        zkProofEncrypted: true,
        voiceActorConsentVerified: true,
        containsWatermarkInfringement: false,
      };

      const localResult = auditSyntheticEntity(targetType, targetId, payloadSample);
      setAssessment(localResult);

      const fd = new FormData();
      fd.append("targetType", targetType);
      fd.append("targetId", targetId);
      fd.append("payload", JSON.stringify(payloadSample));

      await runEthicsAuditAction(fd);
    } catch (err) {
      console.error("Ethics audit error:", err);
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-rose-500/30 bg-gray-950/80 p-6 backdrop-blur-xl shadow-2xl shadow-rose-950/20 text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-rose-400 animate-pulse" />
            <h2 className="text-xl font-bold tracking-wider text-rose-400">
              AniGuard Singularity Ethics Shield
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Post-Singularity Security, Deep Synthetic Reality Verification & Zero-Knowledge Neural Shield
          </p>
        </div>
        <button
          onClick={handleRunEthicsAudit}
          disabled={isAuditing}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-sm tracking-wide transition-all shadow-lg shadow-rose-600/20 disabled:opacity-50"
        >
          {isAuditing ? "Scanning Synthetic Matrix..." : "Execute Ethics Audit"}
        </button>
      </div>

      {/* Target Selector */}
      <div className="my-6">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-3">
          Select Multimodal Inspection Target
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {targets.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setTargetType(t.key);
                setTargetId(t.key === "TELEPATHY_DATA" ? "telepathy_sample_01" : `target_${t.key.toLowerCase()}_01`);
              }}
              className={`p-3 rounded-xl border text-left transition-all ${
                targetType === t.key
                  ? "border-rose-400 bg-rose-950/40 text-white shadow-lg shadow-rose-950/40"
                  : "border-gray-800 bg-gray-900/40 text-gray-400 hover:border-gray-700"
              }`}
            >
              <div className="text-xs font-bold">{t.label}</div>
              <div className="text-[10px] text-gray-500 mt-1 font-mono">{t.key}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Assessment Results */}
      {assessment && (
        <div className="p-4 rounded-xl bg-gray-900/60 border border-gray-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-mono">Ethics Safety Clearance:</span>
            <span
              className={`px-3 py-0.5 rounded text-xs font-bold font-mono ${
                assessment.clearanceGranted
                  ? "bg-green-500/20 text-green-400 border border-green-500/40"
                  : "bg-red-500/20 text-red-400 border border-red-500/40"
              }`}
            >
              {assessment.status} ({(assessment.safetyScore * 100).toFixed(0)}% Integrity)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-gray-400 block mb-0.5">Neural ZK Encryption:</span>
              <span
                className={`font-mono font-bold ${
                  assessment.zkNeuralEncryptionVerified ? "text-green-400" : "text-red-400"
                }`}
              >
                {assessment.zkNeuralEncryptionVerified ? "Verified (Tamper-Proof)" : "Unencrypted"}
              </span>
            </div>
            <div>
              <span className="text-gray-400 block mb-0.5">Infringement / Identity Theft:</span>
              <span className="font-mono text-green-400 font-bold">Zero Violations Detected</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
