import { createClient } from './supabase'

export type SpatialRoomTemplate = 'CONVENTION_HALL' | 'GUILD_LOUNGE' | 'THEATER_SCREENING' | 'MANGA_DOJO'

export interface SpatialRoom {
  id: string
  guild_id?: string | null
  name: string
  room_template: SpatialRoomTemplate
  max_capacity: number
  is_active: boolean
  active_occupants?: number
  created_at: string
}

export interface SpatialAvatar {
  id: string
  user_id: string
  username?: string
  model_url: string
  unlocked_shaders: string[]
  position_x: number
  position_y: number
  position_z: number
  rotation_y?: number
  updated_at: string
}

export interface RoomParticipant {
  userId: string
  username: string
  avatarUrl: string
  modelUrl: string
  position: { x: number; y: number; z: number }
  rotationY: number
  isMuted: boolean
  isSpeaking: boolean
}

export interface SpatialAudioSettings {
  panningModel: 'HRTF' | 'equalpower'
  distanceModel: 'inverse' | 'linear' | 'exponential'
  refDistance: number
  maxDistance: number
  rolloffFactor: number
  coneInnerAngle: number
  coneOuterAngle: number
  coneOuterGain: number
}

export interface ScreeningRoomState {
  roomId: string
  malId: number
  title: string
  videoUrl: string
  currentTimeSeconds: number
  isPlaying: boolean
  hostUserId: string
  lastSyncedAtMs: number
}

// ============================================================================
// CURATED DEMO ROOMS & BENCHMARKS (V14)
// ============================================================================

export const SEED_SPATIAL_ROOMS: SpatialRoom[] = [
  {
    id: 'room-convention-01',
    guild_id: null,
    name: 'Neo-Akiba Virtual Convention Hall',
    room_template: 'CONVENTION_HALL',
    max_capacity: 100,
    is_active: true,
    active_occupants: 42,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'room-guild-02',
    guild_id: 'guild-celestial-01',
    name: 'Celestial Vanguard Guild Lounge',
    room_template: 'GUILD_LOUNGE',
    max_capacity: 40,
    is_active: true,
    active_occupants: 18,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'room-theater-03',
    guild_id: null,
    name: 'Cyberpunk Synchronized 4K Screening Room',
    room_template: 'THEATER_SCREENING',
    max_capacity: 60,
    is_active: true,
    active_occupants: 29,
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 'room-dojo-04',
    guild_id: null,
    name: 'Manga Creators 3D Workshop Dojo',
    room_template: 'MANGA_DOJO',
    max_capacity: 25,
    is_active: true,
    active_occupants: 9,
    created_at: new Date().toISOString(),
  },
]

export const SEED_SCREENING_STATE: ScreeningRoomState = {
  roomId: 'room-theater-03',
  malId: 52991, // Frieren
  title: 'Sousou no Frieren - Episode 1 Synchronized Screening',
  videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  currentTimeSeconds: 45.2,
  isPlaying: true,
  hostUserId: 'usr-admin-01',
  lastSyncedAtMs: Date.now(),
}

// In-memory fallback state for mock & edge runtimes
const inMemoryRooms: SpatialRoom[] = [...SEED_SPATIAL_ROOMS]
const inMemoryAvatars: Map<string, SpatialAvatar> = new Map([
  [
    'usr-demo-01',
    {
      id: 'avatar-demo-01',
      user_id: 'usr-demo-01',
      username: 'CyberPilot',
      model_url: '/assets/3d/avatars/cyber_scout.glb',
      unlocked_shaders: ['NEON_RIM', 'HOLOGRAM_SCANLINE', 'CHRONO_GLITCH'],
      position_x: 0,
      position_y: 0,
      position_z: 0,
      rotation_y: 0,
      updated_at: new Date().toISOString(),
    },
  ],
])

/**
 * Calculates spatial audio volume attenuation and panning based on 3D Euclidean distance.
 * Returns volume (0.0 - 1.0) and pan (-1.0 to 1.0) using inverse distance falloff.
 */
export function calculateSpatialAudioAttenuation(
  listenerPos: { x: number; y: number; z: number },
  sourcePos: { x: number; y: number; z: number },
  maxDistance = 25,
  refDistance = 2
): { volume: number; pan: number; distance: number } {
  const dx = sourcePos.x - listenerPos.x
  const dy = sourcePos.y - listenerPos.y
  const dz = sourcePos.z - listenerPos.z

  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz)

  if (distance <= refDistance) {
    const pan = Math.max(-1, Math.min(1, dx / refDistance))
    return { volume: 1.0, pan, distance }
  }

  if (distance >= maxDistance) {
    return { volume: 0.0, pan: 0, distance }
  }

  // Inverse distance falloff model
  const volume = Math.max(0, Math.min(1, refDistance / (refDistance + 1.2 * (distance - refDistance))))
  const pan = Math.max(-1, Math.min(1, dx / Math.max(1, distance)))

  return { volume: Math.round(volume * 100) / 100, pan: Math.round(pan * 100) / 100, distance: Math.round(distance * 10) / 10 }
}

/**
 * Synchronized theater drift correction (< 25ms SLA).
 * Calculates whether local client video should seek or adjust playback rate.
 */
export function calculateScreeningDrift(
  clientTimeSeconds: number,
  serverAnchorTimeSeconds: number,
  lastSyncedAtMs: number,
  isPlaying: boolean
): { driftMs: number; needsCorrection: boolean; recommendedAction: 'SEEK' | 'RATE_UP' | 'RATE_DOWN' | 'NONE' } {
  if (!isPlaying) {
    const staticDiffMs = (clientTimeSeconds - serverAnchorTimeSeconds) * 1000
    return {
      driftMs: Math.round(staticDiffMs),
      needsCorrection: Math.abs(staticDiffMs) > 25,
      recommendedAction: Math.abs(staticDiffMs) > 25 ? 'SEEK' : 'NONE',
    }
  }

  const elapsedSeconds = (Date.now() - lastSyncedAtMs) / 1000
  const expectedCurrentTime = serverAnchorTimeSeconds + elapsedSeconds
  const driftMs = (clientTimeSeconds - expectedCurrentTime) * 1000

  // SLA: < 25ms frame-accurate synchronization
  if (Math.abs(driftMs) <= 25) {
    return { driftMs: Math.round(driftMs), needsCorrection: false, recommendedAction: 'NONE' }
  }

  if (Math.abs(driftMs) > 800) {
    // Large jump: Hard seek
    return { driftMs: Math.round(driftMs), needsCorrection: true, recommendedAction: 'SEEK' }
  }

  // Micro-drift: Micro rate adjustment to avoid audio pitch pops
  return {
    driftMs: Math.round(driftMs),
    needsCorrection: true,
    recommendedAction: driftMs > 0 ? 'RATE_DOWN' : 'RATE_UP',
  }
}

/**
 * Fetch all available spatial metaverse rooms.
 */
export async function getSpatialRooms(): Promise<SpatialRoom[]> {
  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('spatial_rooms')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error || !data || data.length === 0) {
      return inMemoryRooms
    }

    return data as SpatialRoom[]
  } catch {
    return inMemoryRooms
  }
}

/**
 * Fetch a spatial room by ID.
 */
export async function getSpatialRoomById(id: string): Promise<SpatialRoom | null> {
  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('spatial_rooms')
      .select('*')
      .eq('id', id)
      .single()

    if (error || !data) {
      return inMemoryRooms.find(r => r.id === id) || null
    }

    return data as SpatialRoom
  } catch {
    return inMemoryRooms.find(r => r.id === id) || null
  }
}

/**
 * Create a new spatial room.
 */
export async function createSpatialRoom(
  name: string,
  template: SpatialRoomTemplate,
  guildId?: string | null,
  maxCapacity = 50
): Promise<SpatialRoom> {
  const newRoom: SpatialRoom = {
    id: `room-${Date.now()}`,
    guild_id: guildId || null,
    name,
    room_template: template,
    max_capacity: maxCapacity,
    is_active: true,
    active_occupants: 1,
    created_at: new Date().toISOString(),
  }

  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('spatial_rooms')
      .insert({
        name,
        room_template: template,
        guild_id: guildId || null,
        max_capacity: maxCapacity,
      })
      .select()
      .single()

    if (!error && data) {
      return data as SpatialRoom
    }
  } catch {
    // fallback
  }

  inMemoryRooms.unshift(newRoom)
  return newRoom
}

/**
 * Fetch user's spatial avatar.
 */
export async function getSpatialAvatar(userId: string): Promise<SpatialAvatar | null> {
  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('spatial_avatars')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()

    if (!error && data) {
      return data as SpatialAvatar
    }
  } catch {
    // fallback
  }

  return inMemoryAvatars.get(userId) || {
    id: `avatar-${userId}`,
    user_id: userId,
    model_url: '/assets/3d/avatars/default_scout.glb',
    unlocked_shaders: ['NEON_RIM'],
    position_x: 0,
    position_y: 0,
    position_z: 0,
    updated_at: new Date().toISOString(),
  }
}

/**
 * Update user avatar position in 3D space.
 */
export async function updateSpatialAvatarPosition(
  userId: string,
  modelUrl: string,
  pos: { x: number; y: number; z: number },
  unlockedShaders?: string[]
): Promise<SpatialAvatar> {
  const updated: SpatialAvatar = {
    id: inMemoryAvatars.get(userId)?.id || `avatar-${userId}`,
    user_id: userId,
    model_url: modelUrl,
    unlocked_shaders: unlockedShaders || inMemoryAvatars.get(userId)?.unlocked_shaders || ['NEON_RIM'],
    position_x: pos.x,
    position_y: pos.y,
    position_z: pos.z,
    updated_at: new Date().toISOString(),
  }

  inMemoryAvatars.set(userId, updated)

  try {
    const supabase = createClient()
    await supabase.rpc('update_spatial_avatar_position', {
      p_user_id: userId,
      p_model_url: modelUrl,
      p_x: pos.x,
      p_y: pos.y,
      p_z: pos.z,
    })
  } catch {
    // fallback to inMemory
  }

  return updated
}
