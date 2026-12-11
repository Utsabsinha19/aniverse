import { describe, expect, it } from "vitest"
import {
  DirectorAgent,
  VoiceSynthAgent,
  AudioFXAgent,
  RendererAgent,
  AnimationSwarmCoordinator,
} from "./animation-swarm"
import { SEED_SCRIPTS } from "@/core/clients/manga"

describe("AniVerse V13 Animation Multi-Agent Swarm", () => {
  const samplePanels = SEED_SCRIPTS["proj-cyber-01"].pages[0].panels

  it("DirectorAgent assigns camera motion vectors and shot durations", async () => {
    const director = new DirectorAgent()
    const directives = await director.execute(samplePanels)

    expect(directives.length).toBe(samplePanels.length)
    expect(directives[0]).toHaveProperty("motionType")
    expect(directives[0]).toHaveProperty("transitionType")
    expect(directives[0].fpsTarget).toBe(60)
  })

  it("VoiceSynthAgent extracts dialogue lines with emotional conditioning", async () => {
    const voiceAgent = new VoiceSynthAgent()
    const tasks = await voiceAgent.execute(samplePanels)

    expect(tasks.length).toBeGreaterThan(0)
    expect(tasks[0]).toHaveProperty("characterName")
    expect(tasks[0]).toHaveProperty("emotion")
    expect(tasks[0].wav2lipAlignmentMs).toBeGreaterThan(0)
  })

  it("AudioFXAgent assigns spatial panning to Foley sound effects", async () => {
    const audioAgent = new AudioFXAgent()
    const foley = await audioAgent.execute(samplePanels)

    expect(foley.length).toBeGreaterThan(0)
    expect(foley[0]).toHaveProperty("spatialPan")
    expect(foley[0]).toHaveProperty("ambientIntensityDb")
  })

  it("RendererAgent schedules serverless GPU pipeline stages", async () => {
    const renderer = new RendererAgent()
    const gpuTasks = await renderer.execute(samplePanels.length)

    expect(gpuTasks.length).toBe(4)
    expect(gpuTasks.some((t) => t.engine === "SVD_XT")).toBe(true)
    expect(gpuTasks.some((t) => t.engine === "RIFE_V4")).toBe(true)
    expect(gpuTasks.some((t) => t.engine === "REAL_ESRGAN_ANIME_4K")).toBe(true)
  })

  it("AnimationSwarmCoordinator synthesizes 60 FPS animation render plan", async () => {
    const coordinator = new AnimationSwarmCoordinator()
    const plan = await coordinator.createPlan(SEED_SCRIPTS["proj-cyber-01"])

    expect(plan.mangaProjectId).toBe("proj-cyber-01")
    expect(plan.targetFps).toBe(60)
    expect(plan.totalDurationSeconds).toBeGreaterThan(0)
    expect(plan.cameraDirectives.length).toBeGreaterThan(0)
    expect(plan.gpuPipelineTasks.length).toBe(4)
    expect(plan.synthesizedTimeline).toContain("60 FPS")
  })
})
