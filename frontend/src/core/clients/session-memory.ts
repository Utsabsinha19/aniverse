import { Redis } from "@upstash/redis";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const hasUpstash =
  !!process.env.UPSTASH_REDIS_REST_URL?.trim() &&
  !!process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

const redis = hasUpstash
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : null;

// In-memory fallback map with expiration
const memorySessionStore = new Map<string, { messages: ChatMessage[]; expiresAt: number }>();

const SESSION_TTL_SECONDS = 30 * 60; // 30 minutes

/**
 * Retrieves past conversation turns for a user or anonymous session.
 */
export async function getSessionMemory(sessionId: string): Promise<ChatMessage[]> {
  const key = `ai_session:${sessionId}`;

  if (redis) {
    try {
      const data = await redis.get<ChatMessage[]>(key);
      if (Array.isArray(data)) return data;
    } catch (err) {
      console.warn("[session-memory] Redis get failed, falling back:", err);
    }
  }

  const cached = memorySessionStore.get(key);
  if (cached) {
    if (Date.now() < cached.expiresAt) {
      return cached.messages;
    }
    memorySessionStore.delete(key);
  }

  return [];
}

/**
 * Persists chat history with a 30-minute TTL.
 */
export async function saveSessionMemory(
  sessionId: string,
  messages: ChatMessage[]
): Promise<void> {
  const key = `ai_session:${sessionId}`;
  // Keep last 10 turns to avoid prompt explosion
  const trimmed = messages.slice(-10);

  if (redis) {
    try {
      await redis.set(key, trimmed, { ex: SESSION_TTL_SECONDS });
      return;
    } catch (err) {
      console.warn("[session-memory] Redis set failed, falling back:", err);
    }
  }

  memorySessionStore.set(key, {
    messages: trimmed,
    expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000,
  });
}
