import { describe, expect, it, beforeEach, vi } from "vitest"
import { getActivePolls, votePoll, createPoll, SEED_POLLS } from "./polls"

vi.mock("./supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockResolvedValue({ data: null, error: new Error("Supabase offline") }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: new Error("Supabase offline") }),
        }),
      }),
      upsert: vi.fn().mockResolvedValue({ error: null }),
    }),
  })),
}))

describe("Community Polls Engine (V10)", () => {
  it("retrieves active polls with pre-seeded fallbacks", async () => {
    const polls = await getActivePolls()
    expect(polls.length).toBeGreaterThanOrEqual(2)
    expect(polls[0]).toHaveProperty("options")
    expect(polls[0].total_votes).toBeGreaterThan(0)
  })

  it("registers user votes and recalculates percentage totals", async () => {
    const pollId = SEED_POLLS[0].id
    const initialPolls = await getActivePolls()
    const initialVoteCount = initialPolls[0].options[0].votes_count

    const result = await votePoll({
      pollId,
      optionIndex: 0,
      userId: "test-voter-42",
    })

    expect(result.success).toBe(true)
    expect(result.poll.options[0].votes_count).toBe(initialVoteCount + 1)
    expect(result.poll.user_voted_option).toBe(0)
  })

  it("creates a new community poll with options", async () => {
    const newPoll = await createPoll({
      authorId: "test-author-99",
      title: "Best Studio: Ufotable vs Mappa vs Wit?",
      options: ["Ufotable", "Mappa", "Wit Studio"],
    })

    expect(newPoll).toBeDefined()
    expect(newPoll.title).toBe("Best Studio: Ufotable vs Mappa vs Wit?")
    expect(newPoll.options.length).toBe(3)
    expect(newPoll.total_votes).toBe(0)
  })
})
