import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import { getSpatialRooms, createSpatialRoom, type SpatialRoomTemplate } from "@/core/clients/spatial"

export const dynamic = "force-dynamic"

export const GET = withApiHandler(async () => {
  const rooms = await getSpatialRooms()
  return apiOk({ count: rooms.length, rooms }, 200)
})

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`spatial:room:create:${clientIp}`, 10, 60 * 1000)
  if (!rate.ok) {
    return apiError("Room creation rate limit reached. Please wait a moment.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))
  const name = body.name?.trim()
  const template = body.room_template as SpatialRoomTemplate

  if (!name) {
    return apiError("Room name is required.", 400, "VALIDATION_ERROR")
  }

  const validTemplates: SpatialRoomTemplate[] = [
    "CONVENTION_HALL",
    "GUILD_LOUNGE",
    "THEATER_SCREENING",
    "MANGA_DOJO",
  ]
  const roomTemplate = validTemplates.includes(template) ? template : "CONVENTION_HALL"

  const room = await createSpatialRoom(
    name,
    roomTemplate,
    body.guild_id || null,
    body.max_capacity || 50
  )

  return apiOk({ room }, 201)
})
