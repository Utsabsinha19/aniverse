import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import { AniGuardCoordinator } from "@/features/ai-companion/aniguard-agent"
import { getModerationLogs, type ModerationContentType } from "@/core/clients/moderation"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`ai:aniguard:${clientIp}`, 30, 60 * 1000)
  if (!rate.ok) {
    return apiError("AniGuard moderation rate limit reached. Please wait.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))
  const { target_id, content_type, content, is_spoiler_flagged, user_id } = body

  if (!content || !content.trim()) {
    return apiError("Content payload is required for AniGuard AI moderation.", 400, "VALIDATION_ERROR")
  }

  const contentType: ModerationContentType = content_type || "COMMENT"
  const targetId = target_id || `target-${Date.now()}`

  const coordinator = new AniGuardCoordinator()
  const report = await coordinator.runModerationPipeline(
    targetId,
    contentType,
    content.trim(),
    {
      userId: user_id,
      isSpoilerFlagged: Boolean(is_spoiler_flagged),
    }
  )

  return apiOk({ report }, 200)
})

export const GET = withApiHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url)
  const limit = parseInt(searchParams.get("limit") || "20", 10)
  const logs = await getModerationLogs(limit)
  return apiOk({ count: logs.length, logs }, 200)
})
