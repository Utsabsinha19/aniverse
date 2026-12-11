import { describe, it, expect, vi } from "vitest";
import {
  interactWithSentientCharacterAction,
  fetchSentienceStateAction,
} from "./sentience";

vi.mock("@/core/clients/sentience-engine", () => ({
  getCharacterSentienceState: vi.fn().mockResolvedValue({
    data: {
      id: "sent-1",
      character_id: "char-1",
      user_id: "user-1",
      emotional_vector: { joy: 0.5, trust: 0.5, fear: 0.1, surprise: 0.2, anger: 0.0 },
      relationship_level: 1,
    },
    error: null,
  }),
  evaluatePersonalityDialogue: vi.fn().mockReturnValue({
    response: "I remember you!",
    dominantEmotion: "joy",
    updatedEmotions: { joy: 0.7, trust: 0.6, fear: 0.1, surprise: 0.2, anger: 0.0 },
    newRelationshipLevel: 2,
    memoryNodeId: "mem-test-1",
  }),
  updateCharacterSentience: vi.fn().mockResolvedValue({
    data: {
      id: "sent-1",
      relationship_level: 2,
    },
    error: null,
  }),
}));

describe("Sentience Server Actions", () => {
  it("interacts with sentient character via form data", async () => {
    const fd = new FormData();
    fd.append("characterId", "char-1");
    fd.append("characterName", "Aoi");
    fd.append("userId", "user-1");
    fd.append("message", "Hello friend!");

    const res = await interactWithSentientCharacterAction(fd);
    expect(res.success).toBe(true);
    expect(res.dialogue?.response).toBe("I remember you!");
    expect(res.updatedState?.relationship_level).toBe(2);
  });

  it("fails if required fields are missing", async () => {
    const fd = new FormData();
    const res = await interactWithSentientCharacterAction(fd);
    expect(res.success).toBe(false);
    expect(res.error).toBe("characterId, userId, and message are required");
  });

  it("fetches character sentience state", async () => {
    const res = await fetchSentienceStateAction("char-1", "user-1");
    expect(res.success).toBe(true);
    expect(res.state?.id).toBe("sent-1");
  });
});
