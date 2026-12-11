import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getNovels,
  getNovelBySlug,
  getNovelChapters,
  getNovelChapter,
  getFeaturedNovels,
  incrementNovelViews,
  CURATED_OPEN_SOURCE_NOVELS,
} from "./novels";

// Mock supabase
const mockSelect = vi.fn();
const mockEq = vi.fn();
const mockOrder = vi.fn();
const mockSingle = vi.fn();
const mockUpdate = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "novels") {
        return {
          select: mockSelect.mockReturnValue({
            eq: mockEq.mockReturnThis(),
            order: mockOrder.mockResolvedValue({ data: null, error: new Error("DB offline") }),
            single: mockSingle.mockResolvedValue({ data: null, error: new Error("Not found") }),
          }),
          update: mockUpdate.mockReturnValue({
            eq: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        };
      }
      if (table === "novel_chapters") {
        return {
          select: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              order: vi.fn().mockResolvedValue({ data: null, error: new Error("DB offline") }),
            }),
          }),
        };
      }
      return {};
    },
  }),
}));

describe("AniVerse V25 Open Source Novels Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads all 12 curated open-source novels under offline fallback", async () => {
    const novels = await getNovels();
    expect(novels).toHaveLength(12);
    expect(novels.map((n) => n.slug)).toContain("mother-of-learning");
    expect(novels.map((n) => n.slug)).toContain("no-longer-human");
    expect(novels.map((n) => n.slug)).toContain("blindsight");
    expect(novels.map((n) => n.slug)).toContain("journey-to-the-west");
  });

  it("filters novels by license category", async () => {
    const pdNovels = await getNovels({ licenseType: "PUBLIC_DOMAIN" });
    expect(pdNovels.length).toBeGreaterThan(0);
    expect(pdNovels.every((n) => n.license_type === "PUBLIC_DOMAIN")).toBe(true);

    const ccNovels = await getNovels({ licenseType: "CREATIVE_COMMONS" });
    expect(ccNovels.length).toBe(2); // Blindsight & Little Brother
    expect(ccNovels.map((n) => n.slug)).toEqual(
      expect.arrayContaining(["blindsight", "little-brother"])
    );
  });

  it("filters novels by genre and search keyword", async () => {
    const timeLoopNovels = await getNovels({ genre: "Time Loop" });
    expect(timeLoopNovels.some((n) => n.slug === "mother-of-learning")).toBe(true);

    const searchKafka = await getNovels({ searchQuery: "Kafka" });
    expect(searchKafka.some((n) => n.slug === "the-metamorphosis")).toBe(true);
  });

  it("sorts novels properly", async () => {
    const sortedByChapters = await getNovels({ sortBy: "chapters" });
    expect(sortedByChapters[0].chapter_count).toBeGreaterThanOrEqual(
      sortedByChapters[1].chapter_count
    );

    const sortedByTitle = await getNovels({ sortBy: "title" });
    expect(sortedByTitle[0].title.localeCompare(sortedByTitle[1].title)).toBeLessThanOrEqual(0);
  });

  it("retrieves a novel by its slug", async () => {
    const novel = await getNovelBySlug("mother-of-learning");
    expect(novel).not.toBeNull();
    expect(novel?.author).toBe("Domagoj Kurmaic (nobody103)");
    expect(novel?.chapter_count).toBe(108);

    const invalid = await getNovelBySlug("non-existent-novel-123");
    expect(invalid).toBeNull();
  });

  it("retrieves chapters for a novel", async () => {
    const chapters = await getNovelChapters("mother-of-learning");
    expect(chapters.length).toBeGreaterThan(0);
    expect(chapters[0].chapter_number).toBe(1);
    expect(chapters[0].title).toContain("Good Morning, Brother");

    const ch1 = await getNovelChapter("mother-of-learning", 1);
    expect(ch1).not.toBeNull();
    expect(ch1?.content).toContain("Zorian");

    const nonExistentCh = await getNovelChapter("mother-of-learning", 9999);
    expect(nonExistentCh).toBeNull();
  });

  it("retrieves featured novels and increments views", async () => {
    const featured = await getFeaturedNovels();
    expect(featured.length).toBe(4);

    const views = await incrementNovelViews("mother-of-learning");
    expect(views).toBe(18421);
  });
});
