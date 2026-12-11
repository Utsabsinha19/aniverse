import { describe, it, expect, vi } from "vitest";
import {
  getLocalizedDubPackages,
  createLocalizedDubPackage,
  generateMangaWebVTT,
} from "./dubbing-studio";

vi.mock("./supabase", () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: { message: "Mock fallback" } }),
        }),
      }),
    }),
  })),
}));

describe("AniDub Global Studio Client Engine", () => {
  const animId = "anim-test-project-01";

  it("should fetch localized dub packages with separated stems", async () => {
    const packages = await getLocalizedDubPackages(animId);
    expect(packages.length).toBeGreaterThan(0);
    expect(packages[0].foley_stem_url).toBeDefined();
    expect(packages[0].voice_stem_url).toBeDefined();
  });

  it("should create a localized dub package for Hindi (hi)", async () => {
    const pkg = await createLocalizedDubPackage({
      animationId: animId,
      languageCode: "hi",
    });

    expect(pkg.id).toBeDefined();
    expect(pkg.language_code).toBe("hi");
    expect(pkg.language_name).toBe("Hindi");
    expect(pkg.stem_isolation_snr_db).toBeGreaterThan(20);
  });

  it("should generate valid WebVTT string with manga onomatopoeia styling", () => {
    const vtt = generateMangaWebVTT([
      {
        id: "c1",
        startTime: "00:00:01.000",
        endTime: "00:00:02.500",
        speaker: "Hero",
        japaneseText: "Ikuzo!",
        translatedText: "Let's go!",
        onomatopoeiaEffect: "DOKI DOKI",
      },
    ]);

    expect(vtt).toContain("WEBVTT");
    expect(vtt).toContain("[SFX: DOKI DOKI]");
    expect(vtt).toContain("<v Hero>Let's go!</v>");
  });
});
