import { describe, expect, it, vi } from 'vitest'
import {
  getSpatialRooms,
  getSpatialRoomById,
  createSpatialRoom,
  calculateSpatialAudioAttenuation,
  calculateScreeningDrift,
  updateSpatialAvatarPosition,
} from './spatial'

vi.mock('./supabase', () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: [], error: null }),
          single: vi.fn().mockResolvedValue({ data: null, error: null }),
          maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }),
    rpc: vi.fn().mockResolvedValue({ data: 'mock-avatar-id', error: null }),
  })),
}))

describe('Spatial Metaverse Client & Calculations (V14)', () => {
  it('fetches seed spatial rooms', async () => {
    const rooms = await getSpatialRooms()
    expect(rooms.length).toBeGreaterThanOrEqual(4)
    expect(rooms.some(r => r.room_template === 'CONVENTION_HALL')).toBe(true)
    expect(rooms.some(r => r.room_template === 'THEATER_SCREENING')).toBe(true)
  })

  it('fetches a specific room by id', async () => {
    const room = await getSpatialRoomById('room-convention-01')
    expect(room).not.toBeNull()
    expect(room?.name).toBe('Neo-Akiba Virtual Convention Hall')
  })

  it('creates a new spatial room', async () => {
    const room = await createSpatialRoom('Cyberpunk Arena', 'GUILD_LOUNGE', 'guild-01', 30)
    expect(room.name).toBe('Cyberpunk Arena')
    expect(room.room_template).toBe('GUILD_LOUNGE')
    expect(room.max_capacity).toBe(30)
  })

  it('calculates spatial audio attenuation and stereo panning based on 3D distance', () => {
    const listener = { x: 0, y: 0, z: 0 }

    // Close source within refDistance (2m)
    const closeSource = { x: 1, y: 0, z: 1 }
    const closeResult = calculateSpatialAudioAttenuation(listener, closeSource, 25, 2)
    expect(closeResult.volume).toBe(1.0)

    // Mid distance source (10m)
    const midSource = { x: 8, y: 0, z: 6 }
    const midResult = calculateSpatialAudioAttenuation(listener, midSource, 25, 2)
    expect(midResult.distance).toBe(10)
    expect(midResult.volume).toBeLessThan(1.0)
    expect(midResult.volume).toBeGreaterThan(0.1)
    expect(midResult.pan).toBeGreaterThan(0) // source is to the right

    // Far distance source outside maxDistance (30m > 25m)
    const farSource = { x: 30, y: 0, z: 0 }
    const farResult = calculateSpatialAudioAttenuation(listener, farSource, 25, 2)
    expect(farResult.volume).toBe(0)
  })

  it('evaluates screening room drift and recommends synchronization actions', () => {
    // 1. Within 25ms SLA: no correction needed
    const inSync = calculateScreeningDrift(50.015, 50.0, Date.now(), true)
    expect(inSync.needsCorrection).toBe(false)
    expect(inSync.recommendedAction).toBe('NONE')

    // 2. Small drift (e.g. 120ms): micro rate adjustment recommended
    const microDrift = calculateScreeningDrift(50.15, 50.0, Date.now(), true)
    expect(microDrift.needsCorrection).toBe(true)
    expect(['RATE_DOWN', 'RATE_UP']).toContain(microDrift.recommendedAction)

    // 3. Large desync (e.g. 1500ms jump): hard seek recommended
    const hardDesync = calculateScreeningDrift(52.0, 50.0, Date.now(), true)
    expect(hardDesync.needsCorrection).toBe(true)
    expect(hardDesync.recommendedAction).toBe('SEEK')
  })

  it('updates and persists user spatial avatar coordinates', async () => {
    const avatar = await updateSpatialAvatarPosition(
      'usr-test-01',
      '/assets/3d/avatars/scout.glb',
      { x: 3.5, y: 0, z: -2.1 },
      ['NEON_RIM', 'CHRONO_GLITCH']
    )

    expect(avatar.user_id).toBe('usr-test-01')
    expect(avatar.position_x).toBe(3.5)
    expect(avatar.position_z).toBe(-2.1)
    expect(avatar.unlocked_shaders).toContain('CHRONO_GLITCH')
  })
})
