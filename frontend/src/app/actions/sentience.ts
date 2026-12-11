"use server";

import {
  getCharacterSentienceState,
  updateCharacterSentience,
  evaluatePersonalityDialogue,
  EmotionalVector,
  CharacterSentienceState,
  PersonaDialogueResult,
} from "@/core/clients/sentience-engine";

export async function interactWithSentientCharacterAction(
  formData: FormData
): Promise<{
  success: boolean;
  dialogue?: PersonaDialogueResult;
  updatedState?: CharacterSentienceState;
  error?: string;
}> {
  try {
    const characterId = formData.get("characterId") as string;
    const characterName = (formData.get("characterName") as string) || "Aoi";
    const userId = formData.get("userId") as string;
    const message = formData.get("message") as string;

    if (!characterId || !userId || !message) {
      return { success: false, error: "characterId, userId, and message are required" };
    }

    // Retrieve existing sentience state
    const { data: existing } = await getCharacterSentienceState(characterId, userId);
    const currentEmotions: EmotionalVector = existing?.emotional_vector || {
      joy: 0.5,
      trust: 0.5,
      fear: 0.1,
      surprise: 0.2,
      anger: 0.0,
    };
    const currentLevel = existing?.relationship_level || 1;

    // Evaluate persona dialogue and emotion dynamics
    const dialogue = evaluatePersonalityDialogue(
      characterName,
      currentEmotions,
      message,
      currentLevel
    );

    // Persist updated sentience state and episodic memory
    const { data: updatedState, error } = await updateCharacterSentience({
      characterId,
      userId,
      interactionEvent: {
        id: dialogue.memoryNodeId,
        timestamp: new Date().toISOString(),
        userMessage: message,
        characterResponse: dialogue.response,
        primaryEmotion: dialogue.dominantEmotion,
        relationshipDelta: dialogue.newRelationshipLevel - currentLevel,
      },
      emotionalDelta: dialogue.updatedEmotions,
      newRelationshipLevel: dialogue.newRelationshipLevel,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return {
      success: true,
      dialogue,
      updatedState: updatedState || undefined,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Internal server error" };
  }
}

export async function fetchSentienceStateAction(
  characterId: string,
  userId: string
): Promise<{
  success: boolean;
  state?: CharacterSentienceState | null;
  error?: string;
}> {
  try {
    if (!characterId || !userId) {
      return { success: false, error: "characterId and userId are required" };
    }
    const { data, error } = await getCharacterSentienceState(characterId, userId);
    if (error) return { success: false, error: error.message };
    return { success: true, state: data };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
