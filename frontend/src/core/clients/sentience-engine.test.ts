import { describe, it, expect, vi } from "vitest";
import {
  evaluatePersonalityDialogue,
  getCharacterSentienceState,
  updateCharacterSentience,
} from "./sentience-engine";

vi.mock("./supabase", () => {
  const mockFrom = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({
      data: {
        id: "sentience-1",
        character_id: "char-aoi",
        user_id: "user-1",
        emotional_vector: { joy: 0.6, trust: 0.7, fear: 0.1, surprise: 0.2, anger: 0.0 },
        episodic_memory_graph: [],
        relationship_level: 2,
      },
      error: null,
    }),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
  });

  return {
    createClient: () => ({
      from: mockFrom,
    }),
  };
});

describe("AniMind Sentience Engine Client", () => {
  it("evaluates personality dialogue conditioned on emotions", () => {
    const initialEmotions = { joy: 0.5, trust: 0.5, fear: 0.1, surprise: 0.2, anger: 0.0 };
    const result = evaluatePersonalityDialogue("Aoi", initialEmotions, "I really love fighting beside you, friend!", 1);

    expect(result.dominantEmotion).toBe("joy");
    expect(result.updatedEmotions.joy).toBeGreaterThan(0.5);
    expect(result.response).toContain("smile");
    expect(result.newRelationshipLevel).toBe(2);
    expect(result.memoryNodeId).toContain("mem_");
  });

  it("handles negative emotion triggers", () => {
    const initialEmotions = { joy: 0.5, trust: 0.5, fear: 0.1, surprise: 0.2, anger: 0.0 };
    const result = evaluatePersonalityDialogue("Aoi", initialEmotions, "I will betray and fight you enemy!", 1);

    expect(result.dominantEmotion).toBe("anger");
    expect(result.updatedEmotions.anger).toBeGreaterThan(0.1);
    expect(result.response).toContain("crossing a line");
  });

  it("fetches character sentience state", async () => {
    const { data, error } = await getCharacterSentienceState("char-aoi", "user-1");
    expect(error).toBeNull();
    expect(data?.relationship_level).toBe(2);
    expect(data?.emotional_vector.trust).toBe(0.7);
  });

  it("updates character sentience state", async () => {
    const { data, error } = await updateCharacterSentience({
      characterId: "char-aoi",
      userId: "user-1",
      interactionEvent: {
        id: "mem-1",
        timestamp: new Date().toISOString(),
        userMessage: "Hello Aoi",
        characterResponse: "Greetings",
        primaryEmotion: "trust",
        relationshipDelta: 1,
      },
      emotionalDelta: { joy: 0.7, trust: 0.8, fear: 0.1, surprise: 0.2, anger: 0.0 },
    });
    expect(error).toBeNull();
  });
});
