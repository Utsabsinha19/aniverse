import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import {
  PLAN_TIERS,
  UserPlanTier,
  updateUserPlanTier,
  getNeonProfile,
} from "@/core/clients/neon-auth"
import { getUser, getProfile } from "@/core/clients/supabase-server"

export const dynamic = "force-dynamic"

export const GET = withApiHandler(async () => {
  const user = await getUser()
  let currentTier: UserPlanTier = "FREE"
  let planStatus = "ACTIVE"
  let totalViewingTime = 0

  if (user) {
    const neonProf = await getNeonProfile(user.id)
    if (neonProf) {
      currentTier = neonProf.plan_tier || "FREE"
      planStatus = neonProf.plan_status || "ACTIVE"
      totalViewingTime = neonProf.total_viewing_time_seconds || 0
    } else {
      const supProf = await getProfile(user.id)
      if (supProf && (supProf as any).plan_tier) {
        currentTier = (supProf as any).plan_tier
      }
    }
  }

  const activePlanConfig = PLAN_TIERS[currentTier] || PLAN_TIERS.FREE

  return apiOk({
    isAuthenticated: Boolean(user),
    userId: user?.id || null,
    currentTier,
    planStatus,
    totalViewingTimeSeconds: totalViewingTime,
    activePlan: activePlanConfig,
    availableTiers: PLAN_TIERS,
  })
})

export const POST = withApiHandler(async (req: Request) => {
  const user = await getUser()
  if (!user) {
    return apiError("Unauthorized: Please log in to update your plan.", 401, "UNAUTHORIZED")
  }

  const body = await req.json().catch(() => ({}))
  const { plan_tier } = body

  if (!plan_tier || !PLAN_TIERS[plan_tier as UserPlanTier]) {
    return apiError(
      `Invalid plan_tier: ${plan_tier}. Must be one of: FREE, OTAKU_PRO, KAIJU_ELITE, STUDIO_CREATOR`,
      400,
      "VALIDATION_ERROR"
    )
  }

  const updatedProfile = await updateUserPlanTier(user.id, plan_tier as UserPlanTier)
  if (!updatedProfile) {
    return apiError("Failed to update user plan tier in Neon database.", 500, "INTERNAL_ERROR")
  }

  return apiOk({
    success: true,
    plan_tier: updatedProfile.plan_tier,
    plan_status: updatedProfile.plan_status,
    activePlan: PLAN_TIERS[updatedProfile.plan_tier],
    profile: updatedProfile,
  })
})
