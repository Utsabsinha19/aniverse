import { createClient } from "./supabase";

export interface AnchorTransform {
  position: [number, number, number]; // x, y, z
  rotation: [number, number, number, number]; // quaternion x, y, z, w
  scale: [number, number, number];
}

export interface ArSpatialAnchor {
  id: string;
  user_id: string;
  anchor_transform: AnchorTransform;
  room_label: string;
  created_at: string;
  device_profile?: "VISION_PRO" | "QUEST_3" | "WEBXR_MOBILE" | "SMART_GLASSES";
}

const memoryAnchors: Record<string, ArSpatialAnchor[]> = {};

/**
 * Saves or updates a WebXR spatial anchor for the 3D companion mascot "Ani".
 */
export async function saveSpatialAnchor(params: {
  userId: string;
  roomLabel: string;
  transform: AnchorTransform;
  deviceProfile?: ArSpatialAnchor["device_profile"];
}): Promise<ArSpatialAnchor> {
  const supabase = createClient();

  const record: ArSpatialAnchor = {
    id: `anchor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    user_id: params.userId,
    room_label: params.roomLabel,
    anchor_transform: params.transform,
    device_profile: params.deviceProfile || "WEBXR_MOBILE",
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("ar_spatial_anchors")
        .insert({
          user_id: params.userId,
          room_label: params.roomLabel,
          anchor_transform: params.transform,
        })
        .select()
        .single();

      if (!error && data) {
        return {
          id: data.id,
          user_id: data.user_id,
          room_label: data.room_label,
          anchor_transform: data.anchor_transform,
          device_profile: params.deviceProfile || "WEBXR_MOBILE",
          created_at: data.created_at,
        };
      }
    } catch {
      // Fallback
    }
  }

  if (!memoryAnchors[params.userId]) {
    memoryAnchors[params.userId] = [];
  }
  memoryAnchors[params.userId].push(record);
  return record;
}

/**
 * Retrieves persisted spatial AR anchors for a user.
 */
export async function getSpatialAnchors(
  userId: string
): Promise<ArSpatialAnchor[]> {
  const supabase = createClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("ar_spatial_anchors")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return data as ArSpatialAnchor[];
      }
    } catch {
      // Fallback
    }
  }

  const userList = memoryAnchors[userId];
  if (userList && userList.length > 0) return userList;

  // Default demo anchor for living room desk
  return [
    {
      id: "anchor-demo-desk",
      user_id: userId,
      room_label: "Living Room Desk",
      anchor_transform: {
        position: [0.0, -0.4, -1.2],
        rotation: [0, 0, 0, 1],
        scale: [1, 1, 1],
      },
      device_profile: "WEBXR_MOBILE",
      created_at: new Date().toISOString(),
    },
  ];
}

/**
 * Calculates directional spatial audio panner parameters for WebAudio PannerNode.
 */
export function calculateSpatialAudioPanner(
  listenerPos: [number, number, number],
  mascotPos: [number, number, number]
): { panX: number; panY: number; panZ: number; distance: number } {
  const dx = mascotPos[0] - listenerPos[0];
  const dy = mascotPos[1] - listenerPos[1];
  const dz = mascotPos[2] - listenerPos[2];
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

  return {
    panX: Number(dx.toFixed(2)),
    panY: Number(dy.toFixed(2)),
    panZ: Number(dz.toFixed(2)),
    distance: Number(dist.toFixed(2)),
  };
}
