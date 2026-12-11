import { describe, expect, it, vi, beforeEach } from "vitest"
import {
  scanContentAction,
  fetchModerationLogsAction,
  resolveModerationAppealAction,
  fetchUserReputationAction,
} from "./moderation"

let mockUser: { id: string } | null = { id: "usr-mod-test" }

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}))

vi.mock("@/core/clients/supabase-server", () => ({
  getUser: vi.fn().mockImplementation(() => Promise.resolve(mockUser)),
}))

vi.mock("@/core/clients/supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockReturnValue({
          limit: vi.fn().mockResolvedValue({ data: [], error: null }),
        }),
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: { reputation_score: 95 }, error: null }),
        }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      }),
    }),
    rpc: vi.fn().mockResolvedValue({ data: 95, error: null }),
  })),
}))

describe("AniGuard Moderation Server Actions (V14)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUser = { id: "usr-mod-test" }
  })

  it("scans clean text and approves", async () => {
    const res = await scanContentAction("target-1", "COMMENT", "I love this anime!")
    expect(res.success).toBe(true)
    expect(res.report?.isAllowed).toBe(true)
    expect(res.report?.actionTaken).toBe("APPROVED")
  })

  it("scans toxic content and blocks", async () => {
    const res = await scanContentAction("target-2", "COMMENT", "kys die idiot")
    expect(res.success).toBe(true)
    expect(res.report?.isAllowed).toBe(false)
    expect(res.report?.actionTaken).toBe("BLOCKED")
  })

  it("fetches moderation logs audit queue", async () => {
    const res = await fetchModerationLogsAction(10)
    expect(res.success).toBe(true)
    expect(Array.isArray(res.logs)).toBe(true)
  })

  it("resolves moderation appeal", async () => {
    const res = await resolveModerationAppealAction("mod-log-01", "APPROVED")
    expect(res.success).toBe(true)
    expect(res.log?.action_taken).toBe("APPROVED")
  })

  it("fetches user reputation score", async () => {
    const res = await fetchUserReputationAction()
    expect(res.success).toBe(true)
    expect(res.reputationScore).toBeGreaterThanOrEqual(0)
    expect(res.reputationScore).toBeLessThanOrEqual(100)
  })
})
