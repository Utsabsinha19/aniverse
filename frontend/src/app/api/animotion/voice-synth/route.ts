import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import { synthesizeVoiceTrack } from "@/core/clients/animotion"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`animotion:voice:${clientIp}`, 20, 60 * 1000)
  if (!rate.ok) {
    return apiError("Voice synthesis rate limit exceeded. Please slow down.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))
  if (!body.dialogue_text) {
    return apiError("dialogue_text is required for voice cloning synthesis.", 400, "VALIDATION_ERROR")
  }

  const result = await synthesizeVoiceTrack({
    characterId: body.character_id || "char-generic",
    dialogueText: body.dialogue_text,
    emotionTag: body.emotion_tag,
    language: body.language || "ja",
  })

  return apiOk(result, 200)
})
