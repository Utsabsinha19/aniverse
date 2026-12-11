import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import {
  getMangaProjectById,
  getProjectCharacters,
  generateMangaScript,
} from "@/core/clients/manga"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  // Upstash sliding window rate limit: 10 req/min for Manga ML as specified in suggestion-v12
  const rate = await checkRateLimit(`manga:script:${clientIp}`, 10, 60 * 1000)
  if (!rate.ok) {
    return apiError("Manga script generation rate limit exceeded. Please wait a minute.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))
  if (!body.project_id || !body.prompt) {
    return apiError("project_id and prompt are required.", 400, "VALIDATION_ERROR")
  }

  const project = await getMangaProjectById(body.project_id)
  if (!project) {
    return apiError("Project not found", 404, "NOT_FOUND")
  }

  const characters = await getProjectCharacters(body.project_id)

  const script = await generateMangaScript({
    projectId: body.project_id,
    title: project.title,
    genre: project.genre,
    stylePreset: project.style_preset,
    prompt: body.prompt,
    characters,
    chapterNumber: body.chapter_number,
  })

  return apiOk({ script }, 200)
})
