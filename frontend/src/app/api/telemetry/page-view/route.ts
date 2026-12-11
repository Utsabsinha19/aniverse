import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { recordUserPageView } from "@/core/clients/neon-auth"
import { getUser } from "@/core/clients/supabase-server"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async (req: Request) => {
  const user = await getUser()
  const userId = user?.id || "usr-anon"

  const body = await req.json().catch(() => ({}))
  const { page_url, page_title, duration_seconds } = body

  if (!page_url) {
    return apiError("page_url is required.", 400, "VALIDATION_ERROR")
  }

  const duration = Math.max(1, Number(duration_seconds) || 1)
  const pv = await recordUserPageView(userId, page_url, page_title, duration)

  return apiOk({ pageView: pv }, 200)
})
