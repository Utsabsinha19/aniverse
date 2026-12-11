import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import { getActivePolls, votePoll, createPoll } from "@/core/clients/polls"

export const dynamic = "force-dynamic"

export const GET = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`polls:get:${clientIp}`, 60, 60 * 1000)
  if (!rate.ok) {
    return apiError("Too many poll requests. Please slow down.", 429, "RATE_LIMITED")
  }

  const { searchParams } = new URL(req.url)
  const userId = searchParams.get("user_id") || undefined

  const polls = await getActivePolls(userId)
  return apiOk({ count: polls.length, polls })
})

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`polls:post:${clientIp}`, 30, 60 * 1000)
  if (!rate.ok) {
    return apiError("Too many vote actions. Please wait a moment.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))

  // Action: vote
  if (body.action === "vote") {
    if (!body.poll_id || body.option_index === undefined) {
      return apiError("poll_id and option_index are required to vote.", 400, "VALIDATION_ERROR")
    }
    const result = await votePoll({
      pollId: body.poll_id,
      optionIndex: Number(body.option_index),
      userId: body.user_id || `usr-${clientIp}`,
    })
    if (!result.success) {
      return apiError(result.error || "Failed to vote", 400, "VOTE_FAILED")
    }
    return apiOk(result)
  }

  // Action: create
  if (!body.title || !Array.isArray(body.options) || body.options.length < 2) {
    return apiError("title and at least 2 options are required.", 400, "VALIDATION_ERROR")
  }

  const newPoll = await createPoll({
    authorId: body.author_id || `usr-${clientIp}`,
    title: body.title,
    options: body.options,
  })

  return apiOk({ poll: newPoll }, 201)
})
