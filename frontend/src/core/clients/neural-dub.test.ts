import { describe, it, expect, vi } from "vitest";
import {
  SUPPORTED_DUB_LANGUAGES,
  getRealtimeDubStreams,
  registerDubStream,
  calculateLipSyncShaderTransforms,
  createVoiceCloneProfile,
} from "./neural-dub";

vi.mock("./supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
      }),
    }),
  })),
}));

describe("AniVoice Live Engine Neural Dubbing", () => {
  it("should support 12 international languages as required by V17 spec", () => {
    expect(SUPPORTED_DUB_LANGUAGES.length).toBe(12);
    const codes = SUPPORTED_DUB_LANGUAGES.map((l) => l.code);
    expect(codes).toContain("ja");
    expect(codes).toContain("en");
    expect(codes).toContain("hi");
    expect(codes).toContain("es");
    expect(codes).toContain("fr");
    expect(codes).toContain("de");
    expect(codes).toContain("ko");
    expect(codes).toContain("zh");
    expect(codes).toContain("pt");
    expect(codes).toContain("ar");
    expect(codes).toContain("bn");
    expect(codes).toContain("ru");
  });

  it("should retrieve or generate realtime dub streams with sub-50ms latency", async () => {
    const streams = await getRealtimeDubStreams(52991);
    expect(streams.length).toBeGreaterThan(0);
    const enStream = streams.find((s) => s.target_language === "en");
    expect(enStream).toBeDefined();
    expect(enStream?.latency_ms).toBeLessThan(50);
  });

  it("should register a new live dub stream", async () => {
    const newStream = await registerDubStream({
      malId: 1001,
      targetLanguage: "hi",
      streamUrl: "https://streams.aniverse.io/live/1001/hi_master.m3u8",
    });

    expect(newStream.id).toBeDefined();
    expect(newStream.target_language).toBe("hi");
  });

  it("should calculate client shader lip-sync transforms from audio frequency data", () => {
    const highEnergy = Array.from({ length: 16 }, () => 200);
    const transform = calculateLipSyncShaderTransforms(highEnergy, 500);

    expect(transform.mouth_open).toBeGreaterThan(0.5);
    expect(transform.phoneme).toBe("AA");

    const silence = Array.from({ length: 16 }, () => 5);
    const silenceTransform = calculateLipSyncShaderTransforms(silence, 600);
    expect(silenceTransform.mouth_open).toBeLessThan(0.1);
    expect(silenceTransform.phoneme).toBe("silence");
  });

  it("should generate a zero-shot voice clone profile", async () => {
    const profile = await createVoiceCloneProfile(
      "Gojo Satoru",
      "https://cdn.aniverse.io/samples/gojo.wav"
    );

    expect(profile.voice_id).toBeDefined();
    expect(profile.character_name).toBe("Gojo Satoru");
    expect(profile.timbre_fingerprint).toBeDefined();
  });
});
