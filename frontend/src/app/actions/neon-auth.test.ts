import { describe, expect, it, vi, beforeEach } from "vitest"
import {
  neonLoginAction,
  neonRegisterAction,
  neonLogoutAction,
  getNeonCurrentUserAction,
  updateNeonProfileAction,
  changeUserPlanAction,
  recordPageViewAction,
  recordContentConsumptionAction,
  getUserContentConsumptionAction,
  getUserPageViewsAction,
} from "./neon-auth"
import { NEON_SESSION_COOKIE } from "@/core/clients/neon-auth"

const mockCookieStore = new Map<string, { value: string; options?: any }>()

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockImplementation(() => ({
    get: vi.fn().mockImplementation((name: string) => mockCookieStore.get(name)),
    set: vi.fn().mockImplementation((name: string, value: string, options?: any) => {
      mockCookieStore.set(name, { value, options })
    }),
    delete: vi.fn().mockImplementation((name: string) => {
      mockCookieStore.delete(name)
    }),
  })),
}))

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}))

describe("Neon Auth Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockCookieStore.clear()
  })

  it("authenticates existing user and sets session cookie", async () => {
    const res = await neonLoginAction("demo@aniverse.com", "DemoPassword123!")
    expect(res.success).toBe(true)
    expect(res.user?.email).toBe("demo@aniverse.com")
    expect(res.profile?.username).toBe("CyberPilot")
    expect(mockCookieStore.has(NEON_SESSION_COOKIE)).toBe(true)
  })

  it("registers new user and sets session cookie", async () => {
    const email = `act_${Date.now()}@aniverse.neon`
    const res = await neonRegisterAction(email, "ActionPassword123!", "actionpilot", "Action Pilot")
    expect(res.success).toBe(true)
    expect(res.user?.email).toBe(email)
    expect(res.profile?.username).toBe("actionpilot")
    expect(mockCookieStore.has(NEON_SESSION_COOKIE)).toBe(true)
  })

  it("retrieves current user from session cookie", async () => {
    await neonLoginAction("demo@aniverse.com", "DemoPassword123!")
    const current = await getNeonCurrentUserAction()
    expect(current.user).not.toBeNull()
    expect(current.user?.email).toBe("demo@aniverse.com")
    expect(current.profile?.username).toBe("CyberPilot")
  })

  it("updates user profile details", async () => {
    await neonLoginAction("demo@aniverse.com", "DemoPassword123!")
    const updateRes = await updateNeonProfileAction({
      display_name: "Updated Neon Pilot",
      bio: "Action test bio description.",
    })
    expect(updateRes.success).toBe(true)
    expect(updateRes.profile?.display_name).toBe("Updated Neon Pilot")
  })

  it("logs out and deletes session cookie", async () => {
    await neonLoginAction("demo@aniverse.com", "DemoPassword123!")
    expect(mockCookieStore.has(NEON_SESSION_COOKIE)).toBe(true)

    const logoutRes = await neonLogoutAction()
    expect(logoutRes.success).toBe(true)
    expect(mockCookieStore.has(NEON_SESSION_COOKIE)).toBe(false)
  })

  it("changes user plan tier to OTAKU_PRO via server action", async () => {
    await neonLoginAction("demo@aniverse.com", "DemoPassword123!")
    const planRes = await changeUserPlanAction("OTAKU_PRO")
    expect(planRes.success).toBe(true)
    expect(planRes.profile?.plan_tier).toBe("OTAKU_PRO")
  })

  it("records page view telemetry via server action", async () => {
    await neonLoginAction("demo@aniverse.com", "DemoPassword123!")
    const res = await recordPageViewAction("/spatial", "Spatial Metaverse", 45)
    expect(res.success).toBe(true)
    expect(res.pageView?.page_url).toBe("/spatial")
    expect(res.pageView?.view_duration_seconds).toBe(45)

    const viewsRes = await getUserPageViewsAction(5)
    expect(viewsRes.success).toBe(true)
    expect(viewsRes.views.length).toBeGreaterThan(0)
  })

  it("records and retrieves content consumption telemetry via server action", async () => {
    await neonLoginAction("demo@aniverse.com", "DemoPassword123!")
    const consumeRes = await recordContentConsumptionAction({
      content_type: "SPATIAL_WORLD",
      content_id: "world-shibuya-crossing",
      content_title: "Shibuya Crossing 3D Lounge",
      progress_seconds: 300,
      total_duration_seconds: 600,
      is_completed: false,
    })

    expect(consumeRes.success).toBe(true)
    expect(consumeRes.consumption?.content_title).toBe("Shibuya Crossing 3D Lounge")

    const historyRes = await getUserContentConsumptionAction(5)
    expect(historyRes.success).toBe(true)
    expect(historyRes.items.some((i) => i.content_id === "world-shibuya-crossing")).toBe(true)
  })
})

