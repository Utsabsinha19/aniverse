import { z } from "zod";
import { apiError, apiOk, readJson, withApiHandler } from "@/core/utils/api";
import { checkRateLimit } from "@/core/clients/rate-limit";
import { createClient, getUser } from "@/core/clients/supabase-server";
import { askAniverse } from "@/features/ai-companion/ai.service";
import { getSessionMemory, saveSessionMemory, ChatMessage } from "@/core/clients/session-memory";

export const dynamic = "force-dynamic";

const voiceSchema = z.object({
  transcript: z.string().trim().min(1, "Transcript is required").max(1000),
});

export const POST = withApiHandler(async (req: Request) => {
  const user = await getUser();
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon";
  const rateKey = user ? `voice:${user.id}` : `voice:ip:${clientIp}`;
  const sessionKey = user ? user.id : `anon:${clientIp}`;

  // 15 voice queries per minute
  const rate = await checkRateLimit(rateKey, 15, 60 * 1000);
  if (!rate.ok) {
    return apiError("Too many voice queries. Please slow down.", 429, "RATE_LIMITED");
  }

  const body = await readJson(req);
  const parsed = voiceSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid transcript", 400, "VALIDATION_ERROR");
  }

  const transcript = parsed.data.transcript;

  // Retrieve user watchlist
  const userWatchlistMalIds = new Set<number>();
  if (user) {
    const supabase = createClient();
    const { data: library } = await supabase
      .from("user_anime")
      .select("mal_id")
      .eq("user_id", user.id);

    if (library) {
      for (const item of library) {
        userWatchlistMalIds.add(item.mal_id);
      }
    }
  }

  const history = await getSessionMemory(sessionKey);
  const startTime = Date.now();
  const result = await askAniverse(transcript, userWatchlistMalIds, history);
  const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));

  // Save session memory
  const updatedHistory: ChatMessage[] = [
    ...history,
    { role: "user", content: transcript },
    { role: "assistant", content: result.message },
  ];
  await saveSessionMemory(sessionKey, updatedHistory);

  // If user is authenticated, log into voice_sessions
  if (user) {
    try {
      const supabase = createClient();
      await supabase.from("voice_sessions").insert({
        user_id: user.id,
        transcript,
        ai_response: result.message,
        duration_seconds: durationSeconds,
      });
    } catch (err) {
      console.warn("[api/ai/voice] Failed to log voice session:", err);
    }
  }

  return apiOk({
    ...result,
    source: "voice",
  });
});
