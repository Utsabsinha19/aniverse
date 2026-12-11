import { describe, expect, it, vi, beforeEach } from "vitest"
import {
  fetchSpatialRoomsAction,
  createSpatialRoomAction,
  updateAvatarPositionAction,
  syncScreeningStateAction,
} from "./spatial"

let mockUser: { id: string } | null = { id: "usr-spatial-test" }

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}))

vi.mock("@/core/clients/supabase-server", () => ({
  getUser: vi.fn().mockImplementation(() => Promise.resolve(mockUser)),
}))

vi.mock("@/core/clients/supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: [], error: null }),
        }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
    }),
    rpc: vi.fn().mockResolvedValue({ data: "mock-avatar-id", error: null }),
  })),
}))

describe("Spatial Metaverse Server Actions (V14)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUser = { id: "usr-spatial-test" }
  })

  it("fetches spatial rooms successfully", async () => {
    const res = await fetchSpatialRoomsAction()
    expect(res.success).toBe(true)
    expect(res.rooms.length).toBeGreaterThan(0)
  })

  it("creates a spatial room with valid parameters", async () => {
    const res = await createSpatialRoomAction("Neo Shinjuku Convention", "CONVENTION_HALL")
    expect(res.success).toBe(true)
    expect(res.room?.name).toBe("Neo Shinjuku Convention")
    expect(res.room?.room_template).toBe("CONVENTION_HALL")
  })

  it("rejects empty spatial room name", async () => {
    const res = await createSpatialRoomAction("", "CONVENTION_HALL")
    expect(res.success).toBe(false)
    expect(res.error).toContain("required")
  })

  it("updates user avatar position coordinates", async () => {
    const res = await updateAvatarPositionAction("/assets/3d/avatars/scout.glb", {
      x: 1.2,
      y: 0,
      z: -4.5,
    })
    expect(res.success).toBe(true)
    expect(res.avatar?.position_x).toBe(1.2)
    expect(res.avatar?.position_z).toBe(-4.5)
  })

  it("syncs screening room playback state", async () => {
    const res = await syncScreeningStateAction(
      "room-theater-03",
      52991,
      "Frieren Ep 1",
      "https://example.com/video.mp4",
      120.5,
      true
    )
    expect(res.success).toBe(true)
    expect(res.state?.currentTimeSeconds).toBe(120.5)
    expect(res.state?.isPlaying).toBe(true)
  })
})
