import { describe, expect, it, vi } from "vitest"
import {
  getAnimationProjects,
  getAnimationProjectDetails,
  dispatchAnimationPipeline,
  synthesizeVoiceTrack,
  getRenderQueueStatus,
} from "./animotion"

vi.mock("./supabase", () => ({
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

describe("AniVerse V13 AniMotion Engine Client", () => {
  it("retrieves animation projects with pre-seeded fallbacks", async () => {
    const projects = await getAnimationProjects()
    expect(projects.length).toBeGreaterThan(0)
    expect(projects[0]).toHaveProperty("target_fps")
    expect(projects[0].target_fps).toBe(60)
  })

  it("retrieves project details including multi-track audio episodes", async () => {
    const details = await getAnimationProjectDetails("anim-proj-cyber-01")
    expect(details.project).toBeDefined()
    expect(details.episodes.length).toBeGreaterThan(0)
    expect(details.episodes[0].audio_tracks?.length).toBe(3)
    expect(details.voices.length).toBeGreaterThan(0)
  })

  it("dispatches animation pipeline and schedules GPU job", async () => {
    const result = await dispatchAnimationPipeline({
      mangaProjectId: "proj-cyber-01",
      targetFps: 60,
      resolutionPreset: "1080P_4K_UPSCALED",
    })

    expect(result.success).toBe(true)
    expect(result.animationProjectId).toBeDefined()
    expect(result.jobId).toBeDefined()
    expect(result.estimatedTimeSeconds).toBeGreaterThan(0)
  })

  it("synthesizes emotional character voice dialogue with prosody tags", async () => {
    const res = await synthesizeVoiceTrack({
      characterId: "char-cyber-1",
      dialogueText: "Watch me breach the firewall!",
      emotionTag: "EMOTIONAL_SHOUT",
      language: "ja",
    })

    expect(res.audioUrl).toBeDefined()
    expect(res.prosodyTag).toBe("[JA]_EMOTIONAL_SHOUT")
    expect(res.phonemeCount).toBeGreaterThan(10)
  })

  it("checks render queue status for an active project", async () => {
    const status = await getRenderQueueStatus("anim-proj-cyber-01")
    expect(status).toBeDefined()
    expect(status?.gpu_provider).toBe("MODAL_A10G")
  })
})
