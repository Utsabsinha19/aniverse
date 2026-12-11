import { apiOk, apiError, withApiHandler } from "@/core/utils/api"
import { checkRateLimit } from "@/core/clients/rate-limit"
import { neonSignIn, NEON_SESSION_COOKIE } from "@/core/clients/neon-auth"
import { cookies } from "next/headers"

export const dynamic = "force-dynamic"

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon"
  const rate = await checkRateLimit(`neon:login:${clientIp}`, 10, 60 * 1000)
  if (!rate.ok) {
    return apiError("Too many login attempts. Please wait.", 429, "RATE_LIMITED")
  }

  const body = await req.json().catch(() => ({}))
  const { email, password } = body

  if (!email || !password) {
    return apiError("Email and password are required.", 400, "VALIDATION_ERROR")
  }

  const result = await neonSignIn(email, password)
  if (!result.success || !result.sessionToken) {
    return apiError(result.error || "Invalid credentials.", 401, "UNAUTHORIZED")
  }

  const cookieStore = cookies()
  cookieStore.set(NEON_SESSION_COOKIE, result.sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 30 * 86400,
    path: "/",
  })

  return apiOk({ user: result.user, profile: result.profile }, 200)
})
