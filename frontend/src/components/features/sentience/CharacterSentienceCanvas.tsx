"use client";

import React, { useState, useEffect } from "react";
import {
  EmotionalVector,
  EpisodicMemoryEvent,
  evaluatePersonalityDialogue,
} from "@/core/clients/sentience-engine";

interface CharacterSentienceCanvasProps {
  characterId?: string;
  characterName?: string;
  userId?: string;
  initialRelationshipLevel?: number;
}

export function CharacterSentienceCanvas({
  characterId = "char-aoi-01",
  characterName = "Aoi (Cyber-Ninja)",
  userId = "user-pilot",
  initialRelationshipLevel = 3,
}: CharacterSentienceCanvasProps) {
  const [inputMessage, setInputMessage] = useState("");
  const [relationshipLevel, setRelationshipLevel] = useState(initialRelationshipLevel);
  const [emotions, setEmotions] = useState<EmotionalVector>({
    joy: 0.65,
    trust: 0.72,
    fear: 0.12,
    surprise: 0.25,
    anger: 0.05,
  });
  const [memories, setMemories] = useState<EpisodicMemoryEvent[]>([
    {
      id: "mem-init-1",
      timestamp: new Date(Date.now() - 3600000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      userMessage: "Welcome to Neo-Shibuya, Aoi.",
      characterResponse: "It feels familiar... like I've walked these neon rooftops before.",
      primaryEmotion: "trust",
      relationshipDelta: 1,
    },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isProcessing) return;

    const userText = inputMessage.trim();
    setInputMessage("");
    setIsProcessing(true);

    // Compute dialogue using sentience logic
    const dialogueResult = evaluatePersonalityDialogue(
      characterName,
      emotions,
      userText,
      relationshipLevel
    );

    // Optimistically update
    setEmotions(dialogueResult.updatedEmotions);
    setRelationshipLevel(dialogueResult.newRelationshipLevel);

    const newMemory: EpisodicMemoryEvent = {
      id: dialogueResult.memoryNodeId,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      userMessage: userText,
      characterResponse: dialogueResult.response,
      primaryEmotion: dialogueResult.dominantEmotion,
      relationshipDelta: dialogueResult.newRelationshipLevel - relationshipLevel,
    };

    setMemories((prev) => [...prev, newMemory]);

    try {
      await fetch("/api/sentience/interact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          characterId,
          characterName,
          userId,
          message: userText,
        }),
      });
    } catch (err) {
      console.error("Sentience sync error", err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-xl p-6 shadow-2xl text-white">
      {/* Header telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-pink-400 animate-ping" />
            <h3 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400">
              AniMind Sentience Engine — {characterName}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Neuromorphic Long-Term Episodic Memory Graph & Evolving AI Persona
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-pink-500/10 border border-pink-500/30 text-xs font-mono text-pink-300">
            Affinity Level: <span className="font-bold text-white text-sm">LVL {relationshipLevel}</span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-slate-300">
            Memories: <span className="font-bold text-cyan-400">{memories.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Avatar & Emotional Radar State */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-black/60 flex items-center justify-center p-4">
            {/* Visual Persona representation */}
            <div className="text-center space-y-3">
              <div className="relative mx-auto w-28 h-28 rounded-full bg-gradient-to-tr from-pink-600 to-cyan-500 p-1 shadow-lg shadow-pink-500/20">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-cyan-300">
                  AOI
                </div>
              </div>
              <div className="text-xs font-mono text-cyan-300">
                SENTIENCE STATUS: <span className="text-emerald-400 font-bold">CONSCIOUS</span>
              </div>
            </div>
          </div>

          {/* Emotional Dynamics Radar */}
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2.5">
            <div className="text-xs font-semibold text-slate-300">
              Emotional State Vector Dynamics
            </div>
            {([
              { label: "Joy", val: emotions.joy, color: "from-pink-500 to-rose-400" },
              { label: "Trust", val: emotions.trust, color: "from-cyan-500 to-teal-400" },
              { label: "Surprise", val: emotions.surprise, color: "from-purple-500 to-indigo-400" },
              { label: "Fear", val: emotions.fear, color: "from-blue-600 to-blue-400" },
              { label: "Anger", val: emotions.anger, color: "from-amber-600 to-red-500" },
            ] as const).map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-[11px] font-mono">
                  <span className="text-slate-400">{item.label}</span>
                  <span className="text-slate-200 font-bold">{(item.val * 100).toFixed(0)}%</span>
                </div>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${item.color} transition-all duration-500`}
                    style={{ width: `${Math.round(item.val * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Columns: Memory Graph & Interactive Dialogue */}
        <div className="lg:col-span-2 flex flex-col h-[520px] rounded-xl border border-white/10 bg-black/40 overflow-hidden">
          {/* Episodic Memory Feed */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {memories.map((mem) => (
              <div key={mem.id} className="space-y-2 text-xs">
                {/* User Message */}
                <div className="flex justify-end">
                  <div className="max-w-[80%] rounded-xl rounded-tr-sm bg-cyan-600/20 border border-cyan-500/30 px-3.5 py-2.5 text-cyan-100">
                    <div className="text-[10px] text-cyan-400/80 mb-0.5 font-mono">
                      You • {mem.timestamp}
                    </div>
                    {mem.userMessage}
                  </div>
                </div>

                {/* Character Response */}
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-xl rounded-tl-sm bg-purple-600/20 border border-purple-500/30 px-3.5 py-2.5 text-slate-100">
                    <div className="text-[10px] text-pink-400 mb-0.5 font-mono flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-pink-400" />
                      {characterName} • [{mem.primaryEmotion.toUpperCase()}]
                    </div>
                    {mem.characterResponse}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Input Form */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-slate-950/80 flex items-center gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={`Speak to ${characterName}... (e.g. "We need to protect the city tonight")`}
              disabled={isProcessing}
              className="flex-1 rounded-lg bg-white/5 border border-white/15 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={isProcessing || !inputMessage.trim()}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-cyan-500 text-white text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              {isProcessing ? "Evolving..." : "Send"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
