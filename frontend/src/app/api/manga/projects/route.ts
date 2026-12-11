import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import { getMangaProjects, createMangaProject } from "@/core/clients/manga"

export const dynamic = "force-dynamic"

export const GET = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`manga:projects:${clientIp}`, 60, 60 * 1000)
  if (!rate.ok) {
    return apiError("Too many requests. Please slow down.", 429, "RATE_LIMITED")
  }

  const { searchParams } = new URL(req.url)
  const userId = searchParams.get("user_id") || undefined

  const projects = await getMangaProjects(userId)
  return apiOk({ count: projects.length, projects })
})

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`manga:create:${clientIp}`, 20, 60 * 1000)
  if (!rate.ok) {
    return apiError("Rate limit exceeded for project creation.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))
  if (!body.title || !body.genre) {
    return apiError("Title and genre are required.", 400, "VALIDATION_ERROR")
  }

  const project = await createMangaProject({
    userId: body.user_id || "usr-demo-01",
    title: body.title,
    genre: body.genre,
    logline: body.logline,
    targetPages: body.target_pages,
    stylePreset: body.style_preset,
  })

  return apiOk({ project }, 201)
})
