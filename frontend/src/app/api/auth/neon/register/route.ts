import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import { neonSignUp, NEON_SESSION_COOKIE } from "@/core/clients/neon-auth"
import { cookies } from "next/headers"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`neon:register:${clientIp}`, 5, 60 * 1000)
  if (!rate.ok) {
    return apiError("Too many registration attempts. Please wait.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))
  const { email, password, username, display_name } = body

  if (!email || !password) {
    return apiError("Email and password are required.", 400, "VALIDATION_ERROR")
  }

  const result = await neonSignUp(email, password, username, display_name)
  if (!result.success || !result.sessionToken) {
    return apiError(result.error || "Registration failed.", 400, "REGISTRATION_ERROR")
  }

  const cookieStore = cookies()
  cookieStore.set(NEON_SESSION_COOKIE, result.sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 86400,
    path: "/",
  })

  return apiOk({ user: result.user, profile: result.profile }, 201)
})
