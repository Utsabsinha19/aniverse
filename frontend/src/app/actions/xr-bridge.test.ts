import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  initiateXrBridgeAction,
  terminateXrBridgeAction,
  fetchUserXrBridgeSessionsAction,
} from "./xr-bridge";

const mockGetUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
  }),
}));

vi.mock("@/core/clients/xr-bridge", () => ({
  createXrBridgeSession: vi.fn().mockImplementation(async (userId: string, platform: string) => {
    if (userId === "error-user") {
      return { data: null, error: new Error("Bridge connection failure") };
    }
    return {
      data: {
        id: "session-001",
        user_id: userId,
        target_platform: platform,
        session_token: "xr_bridge_token_xyz",
        is_active: true,
      },
      error: null,
    };
  }),
  closeXrBridgeSession: vi.fn().mockResolvedValue({
    success: true,
    error: null,
  }),
  fetchUserXrSessions: vi.fn().mockImplementation(async (userId: string) => ({
    data: [
      {
        id: "session-001",
        user_id: userId,
        target_platform: "VISION_OS",
        session_token: "xr_bridge_token_xyz",
        is_active: true,
      },
    ],
    error: null,
  })),
  getPlatformBridgeCapability: vi.fn().mockImplementation((platform: string) => ({
    platform,
    maxFps: 90,
    supportsEyeTracking: true,
    supportsHandTracking: true,
    audioChannels: 6,
    openWebXrCompliant: true,
  })),
}));

describe("XR Bridge Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("initiateXrBridgeAction", () => {
    it("creates a bridge session and returns platform capability for authenticated user", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-alpha" } },
      });

      const fd = new FormData();
      fd.append("targetPlatform", "VISION_OS");

      const res = await initiateXrBridgeAction(fd);
      expect(res.success).toBe(true);
      expect(res.session?.target_platform).toBe("VISION_OS");
      expect(res.capability?.maxFps).toBe(90);
    });

    it("fails when unauthenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
      });

      const fd = new FormData();
      fd.append("targetPlatform", "VISION_OS");

      const res = await initiateXrBridgeAction(fd);
      expect(res.success).toBe(false);
      expect(res.error).toBe("Unauthorized");
    });
  });

  describe("terminateXrBridgeAction", () => {
    it("closes an active XR bridge session", async () => {
      const res = await terminateXrBridgeAction("session-001");
      expect(res.success).toBe(true);
    });

    it("fails if session ID is empty", async () => {
      const res = await terminateXrBridgeAction("");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Session ID is required");
    });
  });

  describe("fetchUserXrBridgeSessionsAction", () => {
    it("returns user bridge sessions", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-alpha" } },
      });

      const res = await fetchUserXrBridgeSessionsAction();
      expect(res.success).toBe(true);
      expect(res.sessions).toHaveLength(1);
    });
  });
});
