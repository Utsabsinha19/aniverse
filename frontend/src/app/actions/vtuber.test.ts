import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  startVtuberStreamAction,
  stopVtuberStreamAction,
  triggerAvatarExpressionAction,
  getLiveVtuberStreamsAction,
} from "./vtuber";

let mockUser: { id: string } | null = { id: "usr-vtuber-act-test" };

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("@/core/clients/supabase-server", () => ({
  getUser: vi.fn().mockImplementation(() => Promise.resolve(mockUser)),
}));

vi.mock("@/core/clients/supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
        order: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
      }),
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: null, error: null }),
      }),
    }),
  })),
}));

describe("AniStreamer AI VTuber Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = { id: "usr-vtuber-act-test" };
  });

  it("starts a VTuber live stream successfully", async () => {
    const res = await startVtuberStreamAction({
      streamTitle: "Mecha Anime Breakdown Live",
      avatarId: "ANI_MECHA_01",
    });

    expect(res.success).toBe(true);
    expect(res.stream).toBeDefined();
    expect(res.stream?.stream_title).toBe("Mecha Anime Breakdown Live");
  });

  it("rejects starting stream without title", async () => {
    const res = await startVtuberStreamAction({
      streamTitle: "   ",
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain("required");
  });

  it("triggers avatar expression from chat action", async () => {
    const res = await triggerAvatarExpressionAction({
      sender: "TestViewer",
      message: "NANI?!",
    });

    expect(res.success).toBe(true);
    expect(res.trigger.triggered_expression).toBe("SURPRISED");
  });

  it("stops a live VTuber broadcast", async () => {
    const res = await stopVtuberStreamAction("stream-test-01");
    expect(res.success).toBe(true);
  });

  it("retrieves live VTuber streams", async () => {
    const streams = await getLiveVtuberStreamsAction();
    expect(Array.isArray(streams)).toBe(true);
  });
});
