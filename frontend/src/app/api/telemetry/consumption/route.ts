import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import {
  recordContentConsumption,
  getUserContentConsumptionHistory,
  ContentConsumptionType,
} from "@/core/clients/neon-auth"
import { getUser } from "@/core/clients/supabase-server"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async (req: Request) => {
  const user = await getUser()
  const userId = user?.id || "usr-anon"

  const body = await req.json().catch(() => ({}))
  const {
    content_type,
    content_id,
    content_title,
    episode_or_chapter_number,
    progress_seconds,
    total_duration_seconds,
    is_completed,
    metadata,
  } = body

  if (!content_type || !content_id || !content_title) {
    return apiError(
      "content_type, content_id, and content_title are required fields.",
      400,
      "VALIDATION_ERROR"
    )
  }

  const validTypes: ContentConsumptionType[] = [
    "ANIME",
    "MANGA",
    "SPATIAL_WORLD",
    "STUDIO_PROJECT",
  ]
  if (!validTypes.includes(content_type)) {
    return apiError(
      `Invalid content_type: ${content_type}. Must be one of: ${validTypes.join(", ")}`,
      400,
      "VALIDATION_ERROR"
    )
  }

  const record = await recordContentConsumption(userId, {
    content_type,
    content_id: String(content_id),
    content_title: String(content_title),
    episode_or_chapter_number:
      episode_or_chapter_number !== undefined
        ? Number(episode_or_chapter_number)
        : undefined,
    progress_seconds:
      progress_seconds !== undefined ? Number(progress_seconds) : undefined,
    total_duration_seconds:
      total_duration_seconds !== undefined
        ? Number(total_duration_seconds)
        : undefined,
    is_completed: Boolean(is_completed),
    metadata: typeof metadata === "object" && metadata !== null ? metadata : {},
  })

  return apiOk({ consumption: record }, 201)
})

export const GET = withApiHandler(async (req: Request) => {
  const user = await getUser()
  if (!user) {
    return apiError("Unauthorized: Please log in to view consumption history.", 401, "UNAUTHORIZED")
  }

  const { searchParams } = new URL(req.url)
  const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 20))

  const items = await getUserContentConsumptionHistory(user.id, limit)
  return apiOk({ items, total: items.length }, 200)
})
