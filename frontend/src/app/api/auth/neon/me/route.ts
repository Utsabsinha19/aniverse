import { apiOk, withApiHandler } from "@/core/utils/api"
import { getNeonUserBySessionToken, NEON_SESSION_COOKIE } from "@/core/clients/neon-auth"
import { cookies } from "next/headers"

export const dynamic = "force-dynamic"

export const GET = withApiHandler(async () => {
  const cookieStore = cookies()
  const token = cookieStore.get(NEON_SESSION_COOKIE)?.value

  if (!token) {
    return apiOk({ authenticated: false, user: null, profile: null }, 200)
  }

  const data = await getNeonUserBySessionToken(token)
  if (!data) {
    return apiOk({ authenticated: false, user: null, profile: null }, 200)
  }

  return apiOk({ authenticated: true, user: data.user, profile: data.profile }, 200)
})
