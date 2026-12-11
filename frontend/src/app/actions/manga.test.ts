import { describe, expect, it, vi, beforeEach } from "vitest"
import {
  createMangaProjectAction,
  getMangaProjectsAction,
  getMangaProjectDetailsAction,
  addMangaCharacterAction,
  generateMangaScriptAction,
} from "./manga"

let mockUser: { id: string } | null = { id: "usr-test-123" }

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
        order: vi.fn().mockResolvedValue({
          data: [{ id: "proj-1", title: "Test", genre: "Action", style_preset: "SHONEN_INK" }],
          error: null,
        }),
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: [], error: null }),
          single: vi.fn().mockResolvedValue({ data: null, error: null }),
          limit: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      }),
      insert: vi.fn().mockImplementation((payload: any) => ({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: { id: "proj-mocked-99", ...payload },
            error: null,
          }),
        }),
      })),
    }),
  })),
}))

describe("Manga Studio Actions & Workflow", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUser = { id: "usr-test-123" }
  })

  it("creates a new manga project successfully", async () => {
    const res = await createMangaProjectAction({
      title: "Neon Valkyrie",
      genre: "Sci-Fi Mecha",
      logline: "Pilots defend the orbital relay.",
      targetPages: 16,
      stylePreset: "CYBERPUNK_LINEART",
    })

    expect(res.success).toBe(true)
    expect(res.project).toBeDefined()
    expect(res.project?.title).toBe("Neon Valkyrie")
  })

  it("validates required title and genre", async () => {
    const res = await createMangaProjectAction({
      title: "",
      genre: "",
    })

    expect(res.success).toBe(false)
    expect(res.error).toContain("required")
  })

  it("fetches manga projects list with pre-seeded fallbacks", async () => {
    const list = await getMangaProjectsAction()
    expect(Array.isArray(list)).toBe(true)
    expect(list.length).toBeGreaterThan(0)
    expect(list[0]).toHaveProperty("style_preset")
  })

  it("retrieves project details including characters and scripts", async () => {
    const details = await getMangaProjectDetailsAction("proj-cyber-01")
    expect(details.project).toBeDefined()
    expect(details.characters.length).toBeGreaterThan(0)
    expect(details.script).toBeDefined()
    expect(details.script?.pages.length).toBeGreaterThan(0)
  })

  it("adds a character to a manga project", async () => {
    const res = await addMangaCharacterAction({
      projectId: "proj-cyber-01",
      name: "Commander Sarah",
      role: "SUPPORTING",
      visualDescription: "Veteran pilot with cybernetic right arm and tactical headset",
    })

    expect(res.success).toBe(true)
    expect(res.character?.name).toBe("Commander Sarah")
  })

  it("generates structured 4-stage manga screenplay with shot specs & sfx", async () => {
    const res = await generateMangaScriptAction({
      projectId: "proj-cyber-01",
      prompt: "The cybernetic dragon awakens underneath Neo-Shibuya",
      chapterNumber: 2,
    })

    expect(res.success).toBe(true)
    expect(res.script).toBeDefined()
    expect(res.script?.chapter_number).toBe(2)
    expect(res.script?.pages[0].panels[0]).toHaveProperty("shot_type")
    expect(res.script?.pages[0].panels[0]).toHaveProperty("camera_angle")
    expect(res.script?.pages[0].panels[0]).toHaveProperty("sound_effects")
  })
})
