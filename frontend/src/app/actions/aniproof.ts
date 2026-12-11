"use server"

import { revalidatePath } from "next/cache"
import { getUser } from "@/core/clients/supabase-server"
import {
  generateZkWatchAttestation,
  verifyZkWatchAttestation,
  getUserAttestations,
  type WatchAttestation,
  type ZkProofPayload,
} from "@/core/clients/aniproof"

export async function generateWatchAttestationAction(
  malId: number,
  episodeNumber: number,
  progressSeconds: number,
  durationSeconds: number,
  animeTitle = "Anime Series"
): Promise<{ success: boolean; attestation?: WatchAttestation; error?: string }> {
  try {
    const user = await getUser()
    const userId = user?.id || "usr-demo-01"

    const result = await generateZkWatchAttestation(
      userId,
      malId,
      episodeNumber,
      progressSeconds,
      durationSeconds,
      animeTitle
    )

    if (result.success) {
      try {
        revalidatePath("/profile")
      } catch {
        // ignore
      }
    }

    return result
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to generate AniProof watch attestation" }
  }
}

export async function verifyWatchAttestationAction(
  attestationHash: string,
  zkProof: ZkProofPayload
): Promise<{ success: boolean; isValid: boolean; verificationNote: string; error?: string }> {
  try {
    const result = verifyZkWatchAttestation(attestationHash, zkProof)
    return { success: true, ...result }
  } catch (err: any) {
    return { success: false, isValid: false, verificationNote: "Verification failed", error: err.message }
  }
}

export async function fetchUserAttestationsAction(): Promise<{
  success: boolean
  attestations: WatchAttestation[]
  error?: string
}> {
  try {
    const user = await getUser()
    const userId = user?.id || "usr-demo-01"
    const attestations = await getUserAttestations(userId)
    return { success: true, attestations }
  } catch (err: any) {
    return { success: false, attestations: [], error: err.message || "Failed to fetch attestations" }
  }
}
