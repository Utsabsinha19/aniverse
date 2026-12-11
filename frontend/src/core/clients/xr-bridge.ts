/**
 * AniVerse V22 — AniBridgeXR Universal Client
 * Universal Cross-Reality Holodeck Bridge, Inter-Reality Avatar & Asset Migration,
 * and Open WebXR Streaming Protocol.
 */

import { createClient } from "./supabase";

export type XrTargetPlatform =
  | "ANIVERSE_HOLODECK"
  | "VRCHAT"
  | "VISION_OS"
  | "HORIZON_WORLDS"
  | "UNREAL_ENGINE_5";

export interface XrBridgeSession {
  id: string;
  user_id: string;
  target_platform: XrTargetPlatform;
  session_token: string;
  is_active: boolean;
  connected_at?: string;
}

export interface XrPlatformCapability {
  platform: XrTargetPlatform;
  maxFps: number;
  supportsEyeTracking: boolean;
  supportsHandTracking: boolean;
  audioChannels: number;
  openWebXrCompliant: boolean;
}

/**
 * Initiates an inter-reality Open WebXR bridge session.
 */
export async function createXrBridgeSession(
  userId: string,
  targetPlatform: XrTargetPlatform
): Promise<{ data: XrBridgeSession | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const sessionToken = `xr_bridge_${targetPlatform.toLowerCase()}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const { data, error } = await supabase
      .from("xr_bridge_sessions")
      .insert({
        user_id: userId,
        target_platform: targetPlatform,
        session_token: sessionToken,
        is_active: true,
      })
      .select()
      .single();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Terminates an active XR bridge session.
 */
export async function closeXrBridgeSession(
  sessionId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const supabase = createClient();
    const { error } = await supabase
      .from("xr_bridge_sessions")
      .update({ is_active: false })
      .eq("id", sessionId);

    if (error) {
      return { success: false, error: new Error(error.message) };
    }

    return { success: true, error: null };
  } catch (err: any) {
    return { success: false, error: err };
  }
}

/**
 * Retrieves all active or recent XR bridge sessions for a user.
 */
export async function fetchUserXrSessions(
  userId: string
): Promise<{ data: XrBridgeSession[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("xr_bridge_sessions")
      .select("*")
      .eq("user_id", userId)
      .order("connected_at", { ascending: false });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data || [], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Inspects streaming capability profiles for a target XR platform.
 */
export function getPlatformBridgeCapability(
  platform: XrTargetPlatform
): XrPlatformCapability {
  switch (platform) {
    case "VISION_OS":
      return {
        platform,
        maxFps: 90,
        supportsEyeTracking: true,
        supportsHandTracking: true,
        audioChannels: 6,
        openWebXrCompliant: true,
      };
    case "ANIVERSE_HOLODECK":
      return {
        platform,
        maxFps: 120,
        supportsEyeTracking: true,
        supportsHandTracking: true,
        audioChannels: 16,
        openWebXrCompliant: true,
      };
    case "VRCHAT":
      return {
        platform,
        maxFps: 72,
        supportsEyeTracking: false,
        supportsHandTracking: true,
        audioChannels: 2,
        openWebXrCompliant: true,
      };
    case "UNREAL_ENGINE_5":
      return {
        platform,
        maxFps: 120,
        supportsEyeTracking: true,
        supportsHandTracking: true,
        audioChannels: 8,
        openWebXrCompliant: true,
      };
    case "HORIZON_WORLDS":
    default:
      return {
        platform,
        maxFps: 72,
        supportsEyeTracking: false,
        supportsHandTracking: true,
        audioChannels: 2,
        openWebXrCompliant: false,
      };
  }
}
