import { NextRequest, NextResponse } from "next/server";
import {
  getCharacterSentienceState,
  updateCharacterSentience,
  evaluatePersonalityDialogue,
  EmotionalVector,
} from "@/core/clients/sentience-engine";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { characterId, characterName = "Aoi", userId, message } = body;

    if (!characterId || !userId || !message) {
      return NextResponse.json(
        { error: "characterId, userId, and message are required" },
        { status: 400 }
      );
    }

    const { data: existing } = await getCharacterSentienceState(characterId, userId);
    const currentEmotions: EmotionalVector = existing?.emotional_vector || {
      joy: 0.5,
      trust: 0.5,
      fear: 0.1,
      surprise: 0.2,
      anger: 0.0,
    };
    const currentLevel = existing?.relationship_level || 1;

    const dialogue = evaluatePersonalityDialogue(
      characterName,
      currentEmotions,
      message,
      currentLevel
    );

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
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      dialogue,
      state: updatedState,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const characterId = searchParams.get("characterId");
    const userId = searchParams.get("userId");

    if (!characterId || !userId) {
      return NextResponse.json(
        { error: "characterId and userId are required" },
        { status: 400 }
      );
    }

    const { data, error } = await getCharacterSentienceState(characterId, userId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, state: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
