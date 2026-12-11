"use server"

import { revalidatePath } from "next/cache"
import { getUser } from "@/core/clients/supabase-server"
import {
  getSpatialRooms,
  getSpatialRoomById,
  createSpatialRoom,
  getSpatialAvatar,
  updateSpatialAvatarPosition,
  type SpatialRoom,
  type SpatialRoomTemplate,
  type SpatialAvatar,
  type ScreeningRoomState,
} from "@/core/clients/spatial"

export async function fetchSpatialRoomsAction(): Promise<{ success: boolean; rooms: SpatialRoom[]; error?: string }> {
  try {
    const rooms = await getSpatialRooms()
    return { success: true, rooms }
  } catch (err: any) {
    return { success: false, rooms: [], error: err.message || "Failed to fetch spatial rooms" }
  }
}

export async function createSpatialRoomAction(
  name: string,
  template: SpatialRoomTemplate,
  guildId?: string | null,
  maxCapacity = 50
): Promise<{ success: boolean; room?: SpatialRoom; error?: string }> {
  try {
    if (!name || name.trim().length === 0) {
      return { success: false, error: "Room name is required" }
    }

    const room = await createSpatialRoom(name.trim(), template, guildId, maxCapacity)
    try {
      revalidatePath("/spatial")
    } catch {
      // ignore
    }
    return { success: true, room }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to create spatial room" }
  }
}

export async function updateAvatarPositionAction(
  modelUrl: string,
  position: { x: number; y: number; z: number },
  unlockedShaders?: string[]
): Promise<{ success: boolean; avatar?: SpatialAvatar; error?: string }> {
  try {
    const user = await getUser()
    const userId = user?.id || "usr-demo-01"

    const avatar = await updateSpatialAvatarPosition(userId, modelUrl, position, unlockedShaders)
    return { success: true, avatar }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update spatial avatar" }
  }
}

export async function syncScreeningStateAction(
  roomId: string,
  malId: number,
  title: string,
  videoUrl: string,
  currentTimeSeconds: number,
  isPlaying: boolean
): Promise<{ success: boolean; state?: ScreeningRoomState; error?: string }> {
  try {
    const user = await getUser()
    const userId = user?.id || "usr-demo-01"

    const state: ScreeningRoomState = {
      roomId,
      malId,
      title,
      videoUrl,
      currentTimeSeconds,
      isPlaying,
      hostUserId: userId,
      lastSyncedAtMs: Date.now(),
    }

    return { success: true, state }
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to sync screening room state" }
  }
}
