import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { SEED_SCREENING_STATE, calculateScreeningDrift, type ScreeningRoomState } from "@/core/clients/spatial"

export const dynamic = "force-dynamic"

let currentScreeningState: ScreeningRoomState = { ...SEED_SCREENING_STATE }

export const GET = withApiHandler(async (req: Request) => {
  const { searchParams } = new URL(req.url)
  const clientTime = parseFloat(searchParams.get("currentTime") || "0")

  const driftEvaluation = calculateScreeningDrift(
    clientTime,
    currentScreeningState.currentTimeSeconds,
    currentScreeningState.lastSyncedAtMs,
    currentScreeningState.isPlaying
  )

  return apiOk(
    {
      state: currentScreeningState,
      driftEvaluation,
      serverTimestampMs: Date.now(),
    },
    200
  )
})

export const POST = withApiHandler(async (req: Request) => {
  const body = await req.json().catch(() => ({}))
  const { roomId, malId, title, videoUrl, currentTimeSeconds, isPlaying, hostUserId } = body

  if (!roomId) {
    return apiError("roomId is required for screening synchronization.", 400, "VALIDATION_ERROR")
  }

  currentScreeningState = {
    roomId,
    malId: malId || currentScreeningState.malId,
    title: title || currentScreeningState.title,
    videoUrl: videoUrl || currentScreeningState.videoUrl,
    currentTimeSeconds: typeof currentTimeSeconds === "number" ? currentTimeSeconds : currentScreeningState.currentTimeSeconds,
    isPlaying: typeof isPlaying === "boolean" ? isPlaying : currentScreeningState.isPlaying,
    hostUserId: hostUserId || currentScreeningState.hostUserId,
    lastSyncedAtMs: Date.now(),
  }

  return apiOk({ state: currentScreeningState, syncedAtMs: currentScreeningState.lastSyncedAtMs }, 200)
})
