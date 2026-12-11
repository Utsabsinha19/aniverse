import { describe, it, expect, vi } from "vitest";
import {
  getLiveVtuberStreams,
  startVtuberStream,
  stopVtuberStream,
  evaluateChatToAvatarTrigger,
} from "./vtuber";

vi.mock("./supabase", () => ({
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

describe("AniStreamer AI VTuber Client Engine", () => {
  it("should fetch live VTuber streams", async () => {
    const streams = await getLiveVtuberStreams();
    expect(streams.length).toBeGreaterThan(0);
    expect(streams[0].stream_title).toBeDefined();
  });

  it("should start and stop a live VTuber broadcast", async () => {
    const stream = await startVtuberStream({
      userId: "usr-tester-vtuber",
      streamTitle: "Weekly Shonen Jump Review",
      avatarId: "ANI_MECHA_WARRIOR",
    });

    expect(stream.id).toBeDefined();
    expect(stream.active_avatar_id).toBe("ANI_MECHA_WARRIOR");
    expect(stream.is_live).toBe(true);

    const stopRes = await stopVtuberStream(stream.id);
    expect(stopRes.success).toBe(true);
  });

  it("should evaluate chat messages and superchats to avatar expressions", () => {
    const superchat = evaluateChatToAvatarTrigger("Gamer123", "Amazing chapter!", 25);
    expect(superchat.triggered_expression).toBe("JOY");
    expect(superchat.sound_effect).toBe("SUPERCHAT_KIRA_KIRA");

    const surprise = evaluateChatToAvatarTrigger("Viewer42", "NANI?! He survived?!");
    expect(surprise.triggered_expression).toBe("SURPRISED");

    const smug = evaluateChatToAvatarTrigger("MangaPro", "Called it, ez prediction.");
    expect(smug.triggered_expression).toBe("SMUG");
  });
});
