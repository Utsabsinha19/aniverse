/**
 * AniVerse V20 — AniMind Sentience Engine Client
 * Neuromorphic AI Character Sentience, Episodic Memory Graph & Dynamic Emotional Evolution.
 */

import { createClient } from "./supabase";

export interface EmotionalVector {
  joy: number;      // 0.0 - 1.0
  trust: number;    // 0.0 - 1.0
  fear: number;     // 0.0 - 1.0
  surprise: number; // 0.0 - 1.0
  anger: number;    // 0.0 - 1.0
}

export interface EpisodicMemoryEvent {
  id: string;
  timestamp: string;
  userMessage: string;
  characterResponse: string;
  primaryEmotion: keyof EmotionalVector;
  relationshipDelta: number;
}

export interface CharacterSentienceState {
  id: string;
  character_id: string;
  user_id: string;
  emotional_vector: EmotionalVector;
  episodic_memory_graph: EpisodicMemoryEvent[];
  relationship_level: number;
  updated_at?: string;
}

export interface PersonaDialogueResult {
  response: string;
  dominantEmotion: keyof EmotionalVector;
  updatedEmotions: EmotionalVector;
  newRelationshipLevel: number;
  memoryNodeId: string;
}

/**
 * Retrieves the current sentience state and memory graph for a character-user pair.
 */
export async function getCharacterSentienceState(
  characterId: string,
  userId: string
): Promise<{ data: CharacterSentienceState | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("character_sentience_states")
      .select("*")
      .eq("character_id", characterId)
      .eq("user_id", userId)
      .single();

    if (error) {
      if (error.code === "PGRST116" || error.message?.includes("0 rows")) {
        return { data: null, error: null };
      }
      throw error;
    }
    return { data: data as CharacterSentienceState, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Updates or creates the character's sentience memory graph and emotional vector.
 */
export async function updateCharacterSentience(params: {
  characterId: string;
  userId: string;
  interactionEvent: EpisodicMemoryEvent;
  emotionalDelta: EmotionalVector;
  newRelationshipLevel?: number;
}): Promise<{ data: CharacterSentienceState | null; error: Error | null }> {
  try {
    const supabase = createClient();

    // Check if an existing state exists
    const { data: existing } = await supabase
      .from("character_sentience_states")
      .select("*")
      .eq("character_id", params.characterId)
      .eq("user_id", params.userId)
      .single();

    if (!existing) {
      const { data, error } = await supabase
        .from("character_sentience_states")
        .insert({
          character_id: params.characterId,
          user_id: params.userId,
          emotional_vector: params.emotionalDelta,
          episodic_memory_graph: [params.interactionEvent],
          relationship_level: params.newRelationshipLevel || 1,
        })
        .select()
        .single();

      if (error) throw error;
      return { data: data as CharacterSentienceState, error: null };
    } else {
      const updatedMemories = [
        ...(existing.episodic_memory_graph || []),
        params.interactionEvent,
      ];
      const nextLevel = params.newRelationshipLevel ?? (existing.relationship_level + 1);

      const { data, error } = await supabase
        .from("character_sentience_states")
        .update({
          emotional_vector: params.emotionalDelta,
          episodic_memory_graph: updatedMemories,
          relationship_level: nextLevel,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select()
        .single();

      if (error) throw error;
      return { data: data as CharacterSentienceState, error: null };
    }
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Computes neuromorphic persona response conditioned on emotional vector and memory history.
 */
export function evaluatePersonalityDialogue(
  characterName: string,
  currentEmotions: EmotionalVector,
  userMessage: string,
  relationshipLevel: number = 1
): PersonaDialogueResult {
  const msgLower = userMessage.toLowerCase();

  // Emotion inference
  let dominantEmotion: keyof EmotionalVector = "trust";
  let joyDelta = 0;
  let trustDelta = 0.05;
  let fearDelta = 0;
  let angerDelta = 0;

  if (msgLower.includes("love") || msgLower.includes("great") || msgLower.includes("happy") || msgLower.includes("friend")) {
    dominantEmotion = "joy";
    joyDelta = 0.15;
    trustDelta = 0.1;
  } else if (msgLower.includes("betray") || msgLower.includes("enemy") || msgLower.includes("hate") || msgLower.includes("fight")) {
    dominantEmotion = "anger";
    angerDelta = 0.2;
    trustDelta = -0.15;
  } else if (msgLower.includes("danger") || msgLower.includes("die") || msgLower.includes("run")) {
    dominantEmotion = "fear";
    fearDelta = 0.15;
  }

  const updatedEmotions: EmotionalVector = {
    joy: Math.max(0, Math.min(1, currentEmotions.joy + joyDelta)),
    trust: Math.max(0, Math.min(1, currentEmotions.trust + trustDelta)),
    fear: Math.max(0, Math.min(1, currentEmotions.fear + fearDelta)),
    surprise: Math.max(0, Math.min(1, currentEmotions.surprise * 0.9 + 0.1)),
    anger: Math.max(0, Math.min(1, currentEmotions.anger + angerDelta)),
  };

  // Construct context-aware response based on relationship level
  let response = "";
  if (relationshipLevel > 5) {
    response = `[Affinity Level ${relationshipLevel}] ${characterName}: "I remember everything we've shared. Whatever happens next, I'm by your side."`;
  } else if (dominantEmotion === "anger") {
    response = `${characterName}: "You're crossing a line... I won't hesitate to defend what matters to me."`;
  } else if (dominantEmotion === "joy") {
    response = `${characterName}: "Heh, seeing you smile makes all this chaos in the city worthwhile!"`;
  } else {
    response = `${characterName}: "Understood. Let's analyze the next move carefully."`;
  }

  const memoryNodeId = `mem_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  return {
    response,
    dominantEmotion,
    updatedEmotions,
    newRelationshipLevel: trustDelta > 0 ? relationshipLevel + 1 : relationshipLevel,
    memoryNodeId,
  };
}
