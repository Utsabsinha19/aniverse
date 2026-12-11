"use client"

import { useState } from "react"
import {
  type WatchAttestation,
  type ZkProofPayload,
} from "@/core/clients/aniproof"
import {
  generateWatchAttestationAction,
  verifyWatchAttestationAction,
} from "@/app/actions/aniproof"

interface AniProofModalProps {
  malId: number
  animeTitle: string
  episodeNumber: number
  progressSeconds: number
  durationSeconds: number
  isOpen: boolean
  onClose: () => void
}

export default function AniProofModal({
  malId,
  animeTitle,
  episodeNumber,
  progressSeconds,
  durationSeconds,
  isOpen,
  onClose,
}: AniProofModalProps) {
  const [attestation, setAttestation] = useState<WatchAttestation | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [verificationResult, setVerificationResult] = useState<{
    isValid: boolean
    verificationNote: string
  } | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  if (!isOpen) return null

  const completionPercent = Math.min(
    100,
    Math.round((progressSeconds / Math.max(1, durationSeconds)) * 100)
  )

  async function handleGenerateProof() {
    setIsGenerating(true)
    setErrorMsg(null)
    setVerificationResult(null)

    const res = await generateWatchAttestationAction(
      malId,
      episodeNumber,
      progressSeconds,
      durationSeconds,
      animeTitle
    )
    setIsGenerating(false)

    if (res.success && res.attestation) {
      setAttestation(res.attestation)
    } else {
      setErrorMsg(res.error || "Failed to generate ZK watch proof.")
    }
  }

  async function handleVerifyProof() {
    if (!attestation) return
    const res = await verifyWatchAttestationAction(
      attestation.attestation_hash,
      attestation.zk_proof
    )
    if (res.success) {
      setVerificationResult({
        isValid: res.isValid,
        verificationNote: res.verificationNote,
      })
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="w-full max-w-lg rounded-2xl border border-line bg-panel p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-line pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-cyan text-base">🛡️</span>
            <h2 className="text-sm font-display uppercase tracking-wider text-ink">
              AniProof Zero-Knowledge Watch Attestation
            </h2>
          </div>
          <button onClick={onClose} className="text-ink-dim hover:text-ink text-sm">
            ✕
          </button>
        </div>

        <div className="space-y-4 text-xs font-mono">
          <div className="rounded-xl border border-line bg-void/60 p-3 space-y-1.5">
            <div className="flex justify-between text-ink-dim">
              <span>Title:</span>
              <strong className="text-ink">{animeTitle}</strong>
            </div>
            <div className="flex justify-between text-ink-dim">
              <span>Episode:</span>
              <strong className="text-cyan">Episode {episodeNumber}</strong>
            </div>
            <div className="flex justify-between text-ink-dim">
              <span>Watch Completion:</span>
              <strong className={completionPercent >= 80 ? "text-cyan" : "text-pink"}>
                {completionPercent}% (Required: &ge; 80%)
              </strong>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl border border-pink/30 bg-pink/10 text-pink text-[11px]">
              {errorMsg}
            </div>
          )}

          {!attestation ? (
            <div className="text-center py-4 space-y-3">
              <p className="text-ink-dim text-[11px] leading-relaxed">
                Generate a cryptographically verifiable ZK proof verifying you completed this episode
                without revealing your personal viewing timestamp or private watch logs.
              </p>
              <button
                onClick={handleGenerateProof}
                disabled={isGenerating || completionPercent < 80}
                className="w-full rounded-xl border border-cyan bg-cyan px-4 py-2.5 text-xs font-bold text-void shadow-lg shadow-cyan/20 hover:bg-cyan/90 disabled:opacity-40 transition-all"
              >
                {isGenerating
                  ? "Computing Groth16 / Poseidon Circuit..."
                  : "Generate ZK Proof-of-Watch"}
              </button>
            </div>
          ) : (
            <div className="space-y-3 animate-fade-in">
              <div className="rounded-xl border border-cyan/40 bg-cyan/10 p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-cyan font-bold">✓ Attestation Verified</span>
                  <span className="rounded-full bg-cyan/20 px-2 py-0.5 text-[10px] text-cyan border border-cyan/40">
                    {attestation.soulbound_badge}
                  </span>
                </div>

                <div className="text-[10px] text-ink-dim break-all pt-1">
                  <span>Hash: </span>
                  <code className="text-cyan">{attestation.attestation_hash}</code>
                </div>

                <div className="text-[10px] text-ink-dim break-all">
                  <span>Commitment: </span>
                  <code className="text-ink">{attestation.zk_proof.circuitCommitment}</code>
                </div>
              </div>

              {verificationResult && (
                <div
                  className={`p-2.5 rounded-xl border text-[11px] ${
                    verificationResult.isValid
                      ? "border-cyan/40 bg-cyan/10 text-cyan"
                      : "border-pink/40 bg-pink/10 text-pink"
                  }`}
                >
                  {verificationResult.verificationNote}
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={handleVerifyProof}
                  className="flex-1 rounded-xl border border-line bg-void px-3 py-2 text-xs font-mono text-ink hover:border-cyan transition-all"
                >
                  Verify Circuit Integrity
                </button>
                <button
                  onClick={onClose}
                  className="rounded-xl border border-cyan bg-cyan px-4 py-2 text-xs font-bold text-void hover:bg-cyan/90"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
