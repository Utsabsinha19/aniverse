"use server"

import { revalidateTag, revalidatePath } from "next/cache"
import { getUser } from "@/core/clients/supabase-server"
import {
  getAnimationProjects,
  getAnimationProjectDetails,
  dispatchAnimationPipeline,
  synthesizeVoiceTrack,
  getRenderQueueStatus,
  type AnimationProject,
  type RenderedEpisode,
  type CharacterVoice,
  type RenderQueueJob,
  type VoiceEmotionTag,
} from "@/core/clients/animotion"

/**
 * Blueprint 2: Next.js 14 Server Action dispatchMangaToAnimationPipeline
 * Triggers animation rendering pipeline for a manga project.
 */
export async function dispatchMangaToAnimationPipelineAction(
  mangaProjectId: string,
  targetFps: number = 60,
  resolutionPreset: string = "1080P_4K_UPSCALED"
): Promise<{
  success: boolean
  animationProjectId?: string
  jobId?: string
  estimatedTimeSeconds?: number
  error?: string
}> {
  try {
    const user = await getUser()
    const userId = user?.id || "usr-demo-01"

    if (!mangaProjectId) {
      return { success: false, error: "mangaProjectId is required" }
    }

    const result = await dispatchAnimationPipeline({
      mangaProjectId,
      targetFps,
      resolutionPreset,
      userId,
    })

    try {
      revalidateTag(`animation-projects-${userId}`)
      revalidatePath("/studio")
    } catch {
      // Revalidation warning
    }

    return result
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to dispatch animation pipeline" }
  }
}

export async function getAnimationProjectsAction(): Promise<AnimationProject[]> {
  const user = await getUser()
  return await getAnimationProjects(user?.id)
}

export async function getAnimationProjectDetailsAction(animationProjectId: string): Promise<{
  project: AnimationProject | null
  episodes: RenderedEpisode[]
  voices: CharacterVoice[]
  activeJob: RenderQueueJob | null
}> {
  return await getAnimationProjectDetails(animationProjectId)
}

export async function synthesizeCharacterVoiceAction(params: {
  characterId: string
  dialogueText: string
  emotionTag?: VoiceEmotionTag
  language?: string
}): Promise<{
  success: boolean
  audioUrl?: string
  phonemeCount?: number
  durationMs?: number
  prosodyTag?: string
  error?: string
}> {
  try {
    if (!params.dialogueText.trim()) {
      return { success: false, error: "dialogueText is required" }
    }

    const result = await synthesizeVoiceTrack(params)
    return { success: true, ...result }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to synthesize voice track" }
  }
}

export async function pollRenderProgressAction(
  animationProjectId: string
): Promise<{ success: boolean; job: RenderQueueJob | null }> {
  const job = await getRenderQueueStatus(animationProjectId)
  return { success: true, job }
}
