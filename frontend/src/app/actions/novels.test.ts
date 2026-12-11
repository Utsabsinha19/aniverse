import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  fetchNovelsAction,
  fetchNovelDetailAction,
  fetchChapterAction,
  recordNovelReadAction,
} from "./novels";

const mockNovels = [
  {
    id: "nov-001",
    slug: "mother-of-learning",
    title: "Mother of Learning",
    author: "Domagoj Kurmaic (nobody103)",
    license: "Open Web Serial",
    license_type: "OPEN_WEB_SERIAL",
    status: "COMPLETED",
    chapter_count: 108,
    genres: ["Progression Fantasy", "Time Loop"],
    synopsis: "Zorian...",
    cover_gradient: "from-violet-900",
    rating: 4.95,
    view_count: 18420,
  },
  {
    id: "nov-002",
    slug: "no-longer-human",
    title: "No Longer Human",
    author: "Osamu Dazai",
    license: "Public Domain",
    license_type: "PUBLIC_DOMAIN",
    status: "COMPLETED",
    chapter_count: 5,
    genres: ["Psychological"],
    synopsis: "Oba Yozo...",
    cover_gradient: "from-slate-900",
    rating: 4.92,
    view_count: 24150,
  },
];

vi.mock("@/core/clients/novels", () => ({
  getNovels: vi.fn().mockImplementation(async (filter?: any) => {
    let list = [...mockNovels];
    if (filter?.searchQuery) {
      const q = filter.searchQuery.toLowerCase();
      list = list.filter(
        (n) => n.title.toLowerCase().includes(q) || n.author.toLowerCase().includes(q)
      );
    }
    return list;
  }),
  getNovelBySlug: vi.fn().mockImplementation(async (slug: string) => {
    return mockNovels.find((n) => n.slug === slug) || null;
  }),
  getNovelChapters: vi.fn().mockImplementation(async (slug: string) => {
    const novel = mockNovels.find((n) => n.slug === slug);
    if (!novel) return [];
    return [
      {
        id: "ch-1",
        novel_id: novel.id,
        chapter_number: 1,
        title: "Chapter 1: Opening",
        content: "Story begins...",
        word_count: 350,
      },
    ];
  }),
  getNovelChapter: vi.fn().mockImplementation(async (slug: string, chapterNumber: number) => {
    if (slug === "mother-of-learning" && chapterNumber === 1) {
      return {
        id: "ch-1",
        novel_id: "nov-001",
        chapter_number: 1,
        title: "Chapter 1: Good Morning, Brother",
        content: "Zorian groaned...",
        word_count: 382,
      };
    }
    return null;
  }),
  incrementNovelViews: vi.fn().mockResolvedValue(18425),
}));

describe("Novels Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetchNovelsAction returns list of open source novels", async () => {
    const res = await fetchNovelsAction();
    expect(res.success).toBe(true);
    expect(res.data.length).toBe(2);
  });

  it("fetchNovelsAction filters by search keyword", async () => {
    const res = await fetchNovelsAction({ searchQuery: "Dazai" });
    expect(res.success).toBe(true);
    expect(res.data.some((n) => n.slug === "no-longer-human")).toBe(true);
    expect(res.data.some((n) => n.slug === "mother-of-learning")).toBe(false);
  });

  it("fetchNovelDetailAction returns novel and chapters", async () => {
    const res = await fetchNovelDetailAction("mother-of-learning");
    expect(res.success).toBe(true);
    expect(res.novel?.title).toBe("Mother of Learning");
    expect(res.chapters.length).toBe(1);
  });

  it("fetchNovelDetailAction returns failure for unknown slug", async () => {
    const res = await fetchNovelDetailAction("unknown-novel-xyz");
    expect(res.success).toBe(false);
    expect(res.novel).toBeNull();
  });

  it("fetchChapterAction returns chapter details", async () => {
    const res = await fetchChapterAction("mother-of-learning", 1);
    expect(res.success).toBe(true);
    expect(res.chapter?.chapter_number).toBe(1);
    expect(res.totalChapters).toBe(108);
  });

  it("recordNovelReadAction increments views", async () => {
    const res = await recordNovelReadAction("mother-of-learning");
    expect(res.success).toBe(true);
    expect(res.newViews).toBe(18425);
  });
});
