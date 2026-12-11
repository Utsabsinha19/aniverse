import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import {
  dispatchAnimationPipeline,
  getRenderQueueStatus,
  getAnimationProjects,
} from "@/core/clients/animotion"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  // Upstash sliding window rate limit: 5 req/min for Animation GPU pipeline as specified in suggestion-v13
  const rate = await checkRateLimit(`animotion:render:${clientIp}`, 5, 60 * 1000)
  if (!rate.ok) {
    return apiError("Animation render queue rate limit reached (max 5/min). Please wait.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))
  if (!body.manga_project_id) {
    return apiError("manga_project_id is required to trigger animation pipeline.", 400, "VALIDATION_ERROR")
  }

  const result = await dispatchAnimationPipeline({
    mangaProjectId: body.manga_project_id,
    targetFps: body.target_fps || 60,
    resolutionPreset: body.resolution_preset || "1080P_4K_UPSCALED",
    userId: body.user_id || `usr-${clientIp}`,
  })

  return apiOk(result, 201)
})

export const GET = withApiHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url)
  const animId = searchParams.get("animation_id")

  if (animId) {
    const job = await getRenderQueueStatus(animId)
    return apiOk({ job })
  }

  const projects = await getAnimationProjects()
  return apiOk({ count: projects.length, projects })
})
