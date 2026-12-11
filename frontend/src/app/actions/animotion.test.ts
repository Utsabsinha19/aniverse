import { describe, expect, it, vi, beforeEach } from "vitest"
import {
  dispatchMangaToAnimationPipelineAction,
  getAnimationProjectsAction,
  getAnimationProjectDetailsAction,
  synthesizeCharacterVoiceAction,
  pollRenderProgressAction,
} from "./animotion"

let mockUser: { id: string } | null = { id: "usr-anim-test" }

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
          eq: vi.fn().mockResolvedValue({ data: [], error: null }),
        }),
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
            }),
          }),
          single: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }),
    rpc: vi.fn().mockResolvedValue({ data: "anim-mock-id", error: null }),
  })),
}))

describe("AniVerse V13 Animation Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUser = { id: "usr-anim-test" }
  })

  it("dispatches manga project to animation pipeline successfully", async () => {
    const res = await dispatchMangaToAnimationPipelineAction("proj-cyber-01", 60)
    expect(res.success).toBe(true)
    expect(res.animationProjectId).toBeDefined()
  })

  it("rejects missing mangaProjectId", async () => {
    const res = await dispatchMangaToAnimationPipelineAction("", 60)
    expect(res.success).toBe(false)
    expect(res.error).toContain("required")
  })

  it("retrieves animation projects list", async () => {
    const list = await getAnimationProjectsAction()
    expect(Array.isArray(list)).toBe(true)
    expect(list.length).toBeGreaterThan(0)
  })

  it("retrieves animation project details with episodes and audio tracks", async () => {
    const details = await getAnimationProjectDetailsAction("anim-proj-cyber-01")
    expect(details.project).toBeDefined()
    expect(details.episodes.length).toBeGreaterThan(0)
  })

  it("synthesizes character voice track with prosody tags", async () => {
    const res = await synthesizeCharacterVoiceAction({
      characterId: "char-cyber-1",
      dialogueText: "System override initiated.",
      emotionTag: "NEUTRAL_RESOLVE",
      language: "en",
    })

    expect(res.success).toBe(true)
    expect(res.prosodyTag).toBe("[EN]_NEUTRAL_RESOLVE")
  })

  it("polls render progress for active job", async () => {
    const res = await pollRenderProgressAction("anim-proj-cyber-01")
    expect(res.success).toBe(true)
    expect(res.job).toBeDefined()
  })
})
