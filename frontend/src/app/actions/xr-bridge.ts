"use server";

import { createClient } from "@/lib/supabase/server";
import {
  createXrBridgeSession,
  closeXrBridgeSession,
  fetchUserXrSessions,
  getPlatformBridgeCapability,
  XrBridgeSession,
  XrTargetPlatform,
  XrPlatformCapability,
} from "@/core/clients/xr-bridge";

export async function initiateXrBridgeAction(
  formData: FormData
): Promise<{
  success: boolean;
  session?: XrBridgeSession;
  capability?: XrPlatformCapability;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const targetPlatform = (formData.get("targetPlatform") as XrTargetPlatform) || "VISION_OS";

    const { data, error } = await createXrBridgeSession(user.id, targetPlatform);
    if (error || !data) return { success: false, error: error?.message || "Failed to initiate XR session" };

    const capability = getPlatformBridgeCapability(targetPlatform);

    return {
      success: true,
      session: data,
      capability,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to initiate XR bridge" };
  }
}

export async function terminateXrBridgeAction(
  sessionId: string
): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    if (!sessionId) return { success: false, error: "Session ID is required" };
    const { success, error } = await closeXrBridgeSession(sessionId);
    if (error) return { success: false, error: error.message };
    return { success };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to terminate XR session" };
  }
}

export async function fetchUserXrBridgeSessionsAction(): Promise<{
  success: boolean;
  sessions?: XrBridgeSession[];
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const { data, error } = await fetchUserXrSessions(user.id);
    if (error) return { success: false, error: error.message };

    return { success: true, sessions: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch XR bridge sessions" };
  }
}
