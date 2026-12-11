"use server"

import { revalidatePath } from "next/cache"
import { getUser } from "@/core/clients/supabase-server"
import {
  getActivePolls,
  votePoll,
  createPoll,
  type CommunityPoll,
} from "@/core/clients/polls"

export async function getActivePollsAction(): Promise<CommunityPoll[]> {
  const user = await getUser()
  return await getActivePolls(user?.id)
}

export async function votePollAction(
  pollId: string,
  optionIndex: number
): Promise<{ success: boolean; poll?: CommunityPoll; error?: string }> {
  try {
    const user = await getUser()
    const userId = user?.id || "usr-anon-voter"

    const result = await votePoll({
      pollId,
      optionIndex,
      userId,
    })

    if (result.success) {
      try {
        revalidatePath("/community")
      } catch {
        // Revalidation warning
      }
      return { success: true, poll: result.poll }
    }

    return { success: false, error: result.error }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to submit vote" }
  }
}

export async function createPollAction(
  title: string,
  options: string[]
): Promise<{ success: boolean; poll?: CommunityPoll; error?: string }> {
  try {
    const user = await getUser()
    const authorId = user?.id || "usr-demo-author"

    const trimmedTitle = title.trim()
    const validOptions = options.map((o) => o.trim()).filter(Boolean)

    if (!trimmedTitle || validOptions.length < 2) {
      return {
        success: false,
        error: "Poll must have a question and at least 2 non-empty options.",
      }
    }

    const poll = await createPoll({
      authorId,
      title: trimmedTitle,
      options: validOptions,
    })

    try {
      revalidatePath("/community")
    } catch {
      // Revalidation warning
    }

    return { success: true, poll }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to create poll" }
  }
}
