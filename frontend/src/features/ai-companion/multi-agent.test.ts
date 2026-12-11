import { describe, expect, it, vi } from "vitest"
import {
  PlannerAgent,
  FranchiseGraphAgent,
  TasteProfilerAgent,
  StreamingLocatorAgent,
  AgentCoordinator,
} from "./multi-agent"

vi.mock("@/core/clients/jikan", () => ({
  searchAnime: vi.fn().mockResolvedValue({
    data: [
      {
        mal_id: 42310,
        title: "Cyberpunk: Edgerunners",
        score: 8.6,
        episodes: 10,
        genres: [{ mal_id: 24, name: "Sci-Fi" }, { mal_id: 1, name: "Action" }],
      },
    ],
  }),
}))

describe("AniVerse V11 Multi-Agent Swarm Reasoning Engine", () => {
  it("PlannerAgent extracts intent, franchise triggers, and streaming indicators", async () => {
    const planner = new PlannerAgent()
    const result = await planner.execute("Where can I stream Fate series in chronological order?")

    expect(result.franchiseKeywords).toContain("fate")
    expect(result.needsStreaming).toBe(true)
  })

  it("FranchiseGraphAgent traverses relations and orders nodes", async () => {
    const graphAgent = new FranchiseGraphAgent()
    const nodes = await graphAgent.execute(["fate"])

    expect(nodes.length).toBeGreaterThanOrEqual(3)
    expect(nodes[0]).toHaveProperty("relation_type")
    expect(nodes[0]).toHaveProperty("recommended_order")
  })

  it("TasteProfilerAgent scores high affinity for overlapping genres", async () => {
    const profiler = new TasteProfilerAgent()
    const score = await profiler.execute(
      { genres: [{ mal_id: 24, name: "Sci-Fi" }, { mal_id: 1, name: "Action" }] } as any,
      [24, 1]
    )

    expect(score).toBeGreaterThanOrEqual(0.9)
  })

  it("StreamingLocatorAgent maps verified streaming platforms", async () => {
    const locator = new StreamingLocatorAgent()
    const sources = await locator.execute(42310) // Cyberpunk Edgerunners

    expect(sources.length).toBeGreaterThan(0)
    expect(sources[0].platform).toBe("Netflix")
    expect(sources[0].direct_url).toContain("netflix.com")
  })

  it("AgentCoordinator orchestrates all 4 agents and synthesizes execution plan", async () => {
    const coordinator = new AgentCoordinator()
    const plan = await coordinator.runSwarm("Recommend me something like Cyberpunk Edgerunners with fast action", [24, 1])

    expect(plan.sub_agents.length).toBe(4)
    expect(plan.sub_agents.every((a) => a.status === "COMPLETED")).toBe(true)
    expect(plan.recommendations.length).toBeGreaterThan(0)
    expect(plan.recommendations[0].anime.title).toBe("Cyberpunk: Edgerunners")
    expect(plan.recommendations[0].confidence_score).toBeGreaterThan(0.7)
    expect(plan.execution_time_ms).toBeGreaterThanOrEqual(0)
  })
})
