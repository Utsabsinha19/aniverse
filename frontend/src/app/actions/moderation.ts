"use server"

import { revalidatePath } from "next/cache"
import { getUser } from "@/core/clients/supabase-server"
import {
  getModerationLogs,
  resolveModerationAppeal,
  getUserReputation,
  type ModerationContentType,
  type ModerationAction,
  type ModerationLog,
} from "@/core/clients/moderation"
import { AniGuardCoordinator, type MultiModalSafetyReport } from "@/features/ai-companion/aniguard-agent"

export async function scanContentAction(
  targetId: string,
  contentType: ModerationContentType,
  text: string,
  isSpoilerFlagged = false
): Promise<{ success: boolean; report?: MultiModalSafetyReport; error?: string }> {
  try {
    const user = await getUser()
    const userId = user?.id

    const coordinator = new AniGuardCoordinator()
    const report = await coordinator.runModerationPipeline(targetId, contentType, text, {
      userId,
      isSpoilerFlagged,
    })

    return { success: true, report }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to scan content via AniGuard AI" }
  }
}

export async function fetchModerationLogsAction(
  limit = 25
): Promise<{ success: boolean; logs: ModerationLog[]; error?: string }> {
  try {
    const logs = await getModerationLogs(limit)
    return { success: true, logs }
  } catch (err: any) {
    return { success: false, logs: [], error: err.message || "Failed to fetch moderation logs" }
  }
}

export async function resolveModerationAppealAction(
  logId: string,
  newAction: ModerationAction
): Promise<{ success: boolean; log?: ModerationLog | null; error?: string }> {
  try {
    const log = await resolveModerationAppeal(logId, newAction)
    try {
      revalidatePath("/admin/moderation")
    } catch {
      // ignore
    }
    return { success: true, log }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to resolve appeal" }
  }
}

export async function fetchUserReputationAction(): Promise<{ success: boolean; reputationScore: number; error?: string }> {
  try {
    const user = await getUser()
    const userId = user?.id || "usr-demo-01"
    const score = await getUserReputation(userId)
    return { success: true, reputationScore: score }
  } catch (err: any) {
    return { success: false, reputationScore: 100, error: err.message || "Failed to fetch user reputation" }
  }
}
