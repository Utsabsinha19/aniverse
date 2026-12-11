"use server"

import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"
import {
  neonSignIn,
  neonSignUp,
  neonSignOut,
  getNeonUserBySessionToken,
  updateNeonUserProfile,
  updateUserPlanTier,
  recordUserPageView,
  recordContentConsumption,
  getUserContentConsumptionHistory,
  getUserPageViews,
  NEON_SESSION_COOKIE,
  type NeonUser,
  type NeonProfile,
  type UserPlanTier,
  type UserPlanStatus,
  type ContentConsumptionType,
  type UserPageView,
  type UserContentConsumption,
} from "@/core/clients/neon-auth"

export async function neonLoginAction(
  email: string,
  password: string
): Promise<{ success: boolean; user?: NeonUser; profile?: NeonProfile; error?: string }> {
  try {
    const result = await neonSignIn(email, password)
    if (!result.success || !result.sessionToken) {
      return { success: false, error: result.error || "Authentication failed." }
    }

    const cookieStore = cookies()
    cookieStore.set(NEON_SESSION_COOKIE, result.sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 86400,
      path: "/",
    })

    try {
      revalidatePath("/")
      revalidatePath("/profile")
    } catch {
      // ignore
    }

    return {
      success: true,
      user: result.user,
      profile: result.profile,
    }
  } catch (err: any) {
    return { success: false, error: err.message || "An unexpected error occurred during sign in." }
  }
}

export async function neonRegisterAction(
  email: string,
  password: string,
  username?: string,
  displayName?: string,
  planTier: UserPlanTier = "FREE"
): Promise<{ success: boolean; user?: NeonUser; profile?: NeonProfile; error?: string }> {
  try {
    const result = await neonSignUp(email, password, username, displayName, planTier)
    if (!result.success || !result.sessionToken) {
      return { success: false, error: result.error || "Registration failed." }
    }

    const cookieStore = cookies()
    cookieStore.set(NEON_SESSION_COOKIE, result.sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 86400,
      path: "/",
    })

    try {
      revalidatePath("/")
      revalidatePath("/profile")
    } catch {
      // ignore
    }

    return {
      success: true,
      user: result.user,
      profile: result.profile,
    }
  } catch (err: any) {
    return { success: false, error: err.message || "An unexpected error occurred during registration." }
  }
}

export async function neonLogoutAction(): Promise<{ success: boolean }> {
  try {
    const cookieStore = cookies()
    const sessionToken = cookieStore.get(NEON_SESSION_COOKIE)?.value
    if (sessionToken) {
      await neonSignOut(sessionToken)
    }

    cookieStore.delete(NEON_SESSION_COOKIE)

    try {
      revalidatePath("/")
    } catch {
      // ignore
    }

    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function getNeonCurrentUserAction(): Promise<{
  user: NeonUser | null
  profile: NeonProfile | null
}> {
  try {
    const cookieStore = cookies()
    const sessionToken = cookieStore.get(NEON_SESSION_COOKIE)?.value
    if (!sessionToken) {
      return { user: null, profile: null }
    }

    const data = await getNeonUserBySessionToken(sessionToken)
    if (!data) {
      return { user: null, profile: null }
    }

    return { user: data.user, profile: data.profile }
  } catch {
    return { user: null, profile: null }
  }
}

export async function updateNeonProfileAction(updates: {
  display_name?: string
  avatar_url?: string
  bio?: string
  plan_tier?: UserPlanTier
  plan_status?: UserPlanStatus
}): Promise<{ success: boolean; profile?: NeonProfile; error?: string }> {
  try {
    const current = await getNeonCurrentUserAction()
    if (!current.user) {
      return { success: false, error: "Unauthorized: No active Neon session." }
    }

    const updated = await updateNeonUserProfile(current.user.id, updates)
    if (!updated) {
      return { success: false, error: "Failed to update profile details in Neon." }
    }

    try {
      revalidatePath("/profile")
    } catch {
      // ignore
    }

    return { success: true, profile: updated }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update profile." }
  }
}

export async function changeUserPlanAction(
  planTier: UserPlanTier
): Promise<{ success: boolean; profile?: NeonProfile; error?: string }> {
  try {
    const current = await getNeonCurrentUserAction()
    if (!current.user) {
      return { success: false, error: "Unauthorized: No active Neon session." }
    }

    const updated = await updateUserPlanTier(current.user.id, planTier)
    if (!updated) {
      return { success: false, error: "Failed to update plan tier." }
    }

    try {
      revalidatePath("/profile")
    } catch {
      // ignore
    }

    return { success: true, profile: updated }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to change user plan." }
  }
}

export async function recordPageViewAction(
  pageUrl: string,
  pageTitle?: string,
  durationSeconds = 1
): Promise<{ success: boolean; pageView?: UserPageView; error?: string }> {
  try {
    const current = await getNeonCurrentUserAction()
    const userId = current.user?.id || "usr-anon"

    const pv = await recordUserPageView(userId, pageUrl, pageTitle, durationSeconds)
    return { success: true, pageView: pv }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to record page view telemetry." }
  }
}

export async function recordContentConsumptionAction(payload: {
  content_type: ContentConsumptionType
  content_id: string
  content_title: string
  episode_or_chapter_number?: number
  progress_seconds?: number
  total_duration_seconds?: number
  is_completed?: boolean
  metadata?: Record<string, any>
}): Promise<{ success: boolean; consumption?: UserContentConsumption; error?: string }> {
  try {
    const current = await getNeonCurrentUserAction()
    const userId = current.user?.id || "usr-anon"

    const consumption = await recordContentConsumption(userId, payload)
    return { success: true, consumption }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to record content consumption." }
  }
}

export async function getUserContentConsumptionAction(
  limit = 20
): Promise<{ success: boolean; items: UserContentConsumption[]; error?: string }> {
  try {
    const current = await getNeonCurrentUserAction()
    if (!current.user) {
      return { success: true, items: [] }
    }

    const items = await getUserContentConsumptionHistory(current.user.id, limit)
    return { success: true, items }
  } catch (err: any) {
    return { success: false, items: [], error: err.message || "Failed to fetch consumption history." }
  }
}

export async function getUserPageViewsAction(
  limit = 20
): Promise<{ success: boolean; views: UserPageView[]; error?: string }> {
  try {
    const current = await getNeonCurrentUserAction()
    if (!current.user) {
      return { success: true, views: [] }
    }

    const views = await getUserPageViews(current.user.id, limit)
    return { success: true, views }
  } catch (err: any) {
    return { success: false, views: [], error: err.message || "Failed to fetch page views." }
  }
}
