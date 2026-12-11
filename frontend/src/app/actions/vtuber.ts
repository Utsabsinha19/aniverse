"use server";

import { revalidateTag } from "next/cache";
import { getUser } from "@/core/clients/supabase-server";
import {
  startVtuberStream,
  stopVtuberStream,
  getLiveVtuberStreams,
  evaluateChatToAvatarTrigger,
  type LiveVtuberStream,
  type ChatInteractionTrigger,
} from "@/core/clients/vtuber";

export async function startVtuberStreamAction(params: {
  streamTitle: string;
  avatarId?: string;
}): Promise<{ success: boolean; stream?: LiveVtuberStream; error?: string }> {
  try {
    const user = await getUser();
    const userId = user?.id || "usr-demo-01";

    if (!params.streamTitle.trim()) {
      return { success: false, error: "streamTitle is required" };
    }

    const stream = await startVtuberStream({
      userId,
      streamTitle: params.streamTitle,
      avatarId: params.avatarId,
    });

    try {
      revalidateTag(`vtuber-stream-${userId}`);
    } catch {
      // Revalidation warning
    }

    return { success: true, stream };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to start stream" };
  }
}

export async function stopVtuberStreamAction(
  streamId: string
): Promise<{ success: boolean }> {
  return await stopVtuberStream(streamId);
}

export async function triggerAvatarExpressionAction(params: {
  sender: string;
  message: string;
  amountUsd?: number;
}): Promise<{ success: boolean; trigger: ChatInteractionTrigger }> {
  const trigger = evaluateChatToAvatarTrigger(
    params.sender,
    params.message,
    params.amountUsd
  );
  return { success: true, trigger };
}

export async function getLiveVtuberStreamsAction(
  userId?: string
): Promise<LiveVtuberStream[]> {
  return await getLiveVtuberStreams(userId);
}
