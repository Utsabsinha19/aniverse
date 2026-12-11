import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createXrBridgeSession,
  closeXrBridgeSession,
  getPlatformBridgeCapability,
} from "./xr-bridge";

const mockInsert = vi.fn();
const mockUpdate = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "xr_bridge_sessions") {
        return {
          insert: mockInsert,
          update: mockUpdate,
        };
      }
      return {};
    },
  }),
}));

describe("XR Bridge Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("evaluates correct streaming capabilities per target platform", () => {
    const vision = getPlatformBridgeCapability("VISION_OS");
    expect(vision.maxFps).toBe(90);
    expect(vision.supportsEyeTracking).toBe(true);
    expect(vision.openWebXrCompliant).toBe(true);

    const holodeck = getPlatformBridgeCapability("ANIVERSE_HOLODECK");
    expect(holodeck.maxFps).toBe(120);
    expect(holodeck.audioChannels).toBe(16);

    const vrchat = getPlatformBridgeCapability("VRCHAT");
    expect(vrchat.maxFps).toBe(72);
  });

  it("creates an XR bridge session in database", async () => {
    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: "session-1",
            user_id: "user-1",
            target_platform: "VISION_OS",
            session_token: "xr_bridge_vision_os_123",
            is_active: true,
          },
          error: null,
        }),
      }),
    });

    const res = await createXrBridgeSession("user-1", "VISION_OS");
    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("session-1");
    expect(res.data?.target_platform).toBe("VISION_OS");
    expect(res.data?.is_active).toBe(true);
  });

  it("closes an XR bridge session cleanly", async () => {
    mockUpdate.mockReturnValue({
      eq: vi.fn().mockResolvedValue({ error: null }),
    });

    const res = await closeXrBridgeSession("session-1");
    expect(res.error).toBeNull();
    expect(res.success).toBe(true);
  });
});
