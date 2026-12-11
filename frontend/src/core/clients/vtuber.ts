import { createClient } from "./supabase";

export type VtuberExpression =
  | "NEUTRAL"
  | "JOY"
  | "SURPRISED"
  | "ANGRY"
  | "SMUG"
  | "WINK";

export interface LiveVtuberStream {
  id: string;
  user_id: string;
  stream_title: string;
  active_avatar_id: string;
  viewer_count: number;
  started_at: string;
  is_live?: boolean;
  active_expression?: VtuberExpression;
  chat_sentiment?: number;
}

export interface ChatInteractionTrigger {
  id: string;
  sender: string;
  message: string;
  amount_usd?: number;
  triggered_expression: VtuberExpression;
  sound_effect?: string;
  timestamp: string;
}

const memoryStreams: LiveVtuberStream[] = [
  {
    id: "vtuber-stream-01",
    user_id: "usr-demo-01",
    stream_title: "Late Night Shonen Manga Deep Dive & Live Drawing",
    active_avatar_id: "ANI_CYBER_NEKO_V2",
    viewer_count: 1420,
    started_at: new Date(Date.now() - 3600000).toISOString(),
    is_live: true,
    active_expression: "JOY",
    chat_sentiment: 4.6,
  },
];

const memoryTriggers: ChatInteractionTrigger[] = [
  {
    id: "trig-01",
    sender: "OtakuKing99",
    message: "Gojo domain expansion was insane!! ₹20 Superchat",
    amount_usd: 20.0,
    triggered_expression: "JOY",
    sound_effect: "DOKI_DOKI_SPARKLE",
    timestamp: new Date().toISOString(),
  },
];

/**
 * Retrieves the active VTuber stream for a user or global public streams.
 */
export async function getLiveVtuberStreams(
  userId?: string
): Promise<LiveVtuberStream[]> {
  const supabase = createClient();

  if (supabase) {
    try {
      let query = supabase.from("live_vtuber_streams").select("*");
      if (userId) {
        query = query.eq("user_id", userId);
      }
      const { data, error } = await query.order("started_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return data as LiveVtuberStream[];
      }
    } catch {
      // Fallback
    }
  }

  if (userId) {
    const found = memoryStreams.filter((s) => s.user_id === userId);
    if (found.length > 0) return found;
  }

  return memoryStreams;
}

/**
 * Starts or creates a new live VTuber stream broadcast.
 */
export async function startVtuberStream(params: {
  userId: string;
  streamTitle: string;
  avatarId?: string;
}): Promise<LiveVtuberStream> {
  const supabase = createClient();

  const record: LiveVtuberStream = {
    id: `stream-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    user_id: params.userId,
    stream_title: params.streamTitle,
    active_avatar_id: params.avatarId || "ANI_CYBER_NEKO_V2",
    viewer_count: 1,
    started_at: new Date().toISOString(),
    is_live: true,
    active_expression: "NEUTRAL",
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("live_vtuber_streams")
        .insert({
          user_id: params.userId,
          stream_title: params.streamTitle,
          active_avatar_id: record.active_avatar_id,
        })
        .select()
        .single();

      if (!error && data) {
        return {
          ...record,
          id: data.id,
          started_at: data.started_at,
        };
      }
    } catch {
      // Fallback
    }
  }

  memoryStreams.unshift(record);
  return record;
}

/**
 * Stops an active live VTuber broadcast.
 */
export async function stopVtuberStream(
  streamId: string
): Promise<{ success: boolean }> {
  const supabase = createClient();

  if (supabase) {
    try {
      await supabase.from("live_vtuber_streams").delete().eq("id", streamId);
    } catch {
      // Fallback
    }
  }

  const idx = memoryStreams.findIndex((s) => s.id === streamId);
  if (idx !== -1) {
    memoryStreams[idx].is_live = false;
  }

  return { success: true };
}

/**
 * Evaluates chat sentiment and superchats to trigger avatar animations.
 */
export function evaluateChatToAvatarTrigger(
  sender: string,
  message: string,
  amountUsd?: number
): ChatInteractionTrigger {
  let expr: VtuberExpression = "NEUTRAL";
  let sfx = "POP";

  const lower = message.toLowerCase();
  if (amountUsd && amountUsd >= 10) {
    expr = "JOY";
    sfx = "SUPERCHAT_KIRA_KIRA";
  } else if (lower.includes("nani") || lower.includes("what") || lower.includes("?!")) {
    expr = "SURPRISED";
    sfx = "SHOCK_GONG";
  } else if (lower.includes("ez") || lower.includes("smug") || lower.includes("heh")) {
    expr = "SMUG";
    sfx = "SMUG_CHIME";
  } else if (lower.includes("hate") || lower.includes("anger") || lower.includes("nooo")) {
    expr = "ANGRY";
    sfx = "THUNDER_RUMBLE";
  } else if (lower.includes("love") || lower.includes("kawaii") || lower.includes("cute")) {
    expr = "JOY";
    sfx = "HEART_SPARKLE";
  }

  const trigger: ChatInteractionTrigger = {
    id: `trig-${Date.now()}`,
    sender,
    message,
    amount_usd: amountUsd,
    triggered_expression: expr,
    sound_effect: sfx,
    timestamp: new Date().toISOString(),
  };

  memoryTriggers.unshift(trigger);
  return trigger;
}
