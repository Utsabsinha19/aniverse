import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import {
  generateZkWatchAttestation,
  getUserAttestations,
  verifyZkWatchAttestation,
} from "@/core/clients/aniproof"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`aniproof:attest:${clientIp}`, 15, 60 * 1000)
  if (!rate.ok) {
    return apiError("AniProof attestation rate limit reached. Please wait.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))
  const { user_id, mal_id, episode_number, progress_seconds, duration_seconds, anime_title } = body

  if (!mal_id || typeof episode_number !== "number") {
    return apiError("mal_id and episode_number are required.", 400, "VALIDATION_ERROR")
  }

  const userId = user_id || `usr-${clientIp}`
  const progress = progress_seconds || 0
  const duration = duration_seconds || 1440 // default 24 min

  const result = await generateZkWatchAttestation(
    userId,
    mal_id,
    episode_number,
    progress,
    duration,
    anime_title || "Anime Title"
  )

  if (!result.success) {
    return apiError(result.error || "Attestation threshold not met.", 400, "THRESHOLD_UNMET")
  }

  return apiOk({ attestation: result.attestation }, 201)
})

export const GET = withApiHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url)
  const userId = searchParams.get("user_id")

  if (!userId) {
    return apiError("user_id parameter is required.", 400, "VALIDATION_ERROR")
  }

  const attestations = await getUserAttestations(userId)
  return apiOk({ count: attestations.length, attestations }, 200)
})
