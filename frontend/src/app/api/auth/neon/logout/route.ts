import { apiOk, withApiHandler } from "@/core/utils/api"
import { neonSignOut, NEON_SESSION_COOKIE } from "@/core/clients/neon-auth"
import { cookies } from "next/headers"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async () => {
  const cookieStore = cookies()
  const token = cookieStore.get(NEON_SESSION_COOKIE)?.value
  if (token) {
    await neonSignOut(token)
  }

  cookieStore.delete(NEON_SESSION_COOKIE)
  return apiOk({ success: true }, 200)
})
