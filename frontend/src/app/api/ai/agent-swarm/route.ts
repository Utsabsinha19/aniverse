import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import { AgentCoordinator } from "@/features/ai-companion/multi-agent"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  // Upstash sliding window rate limit: 15 req/min AI as specified in V11
  const rate = await checkRateLimit(`ai:swarm:${clientIp}`, 15, 60 * 1000)
  if (!rate.ok) {
    return apiError("Swarm agent reasoning rate limit reached. Please wait a moment.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))
  const query = body.query?.trim() || ""

  if (!query) {
    return apiError("Query string is required for multi-agent swarm processing.", 400, "VALIDATION_ERROR")
  }

  const coordinator = new AgentCoordinator()
  const result = await coordinator.runSwarm(query, body.preferred_genres)

  return apiOk(result, 200)
})
