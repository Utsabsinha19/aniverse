"use server";

import {
  getNovels,
  getNovelBySlug,
  getNovelChapters,
  getNovelChapter,
  incrementNovelViews,
  type NovelFilter,
  type Novel,
  type NovelChapter,
} from "@/core/clients/novels";

export async function fetchNovelsAction(
  filter?: NovelFilter
): Promise<{ success: boolean; data: Novel[] }> {
  try {
    const data = await getNovels(filter);
    return { success: true, data };
  } catch (error) {
    return { success: false, data: [] };
  }
}

export async function fetchNovelDetailAction(slug: string): Promise<{
  success: boolean;
  novel: Novel | null;
  chapters: NovelChapter[];
}> {
  try {
    const novel = await getNovelBySlug(slug);
    if (!novel) return { success: false, novel: null, chapters: [] };

    const chapters = await getNovelChapters(slug);
    return { success: true, novel, chapters };
  } catch (error) {
    return { success: false, novel: null, chapters: [] };
  }
}

export async function fetchChapterAction(
  slug: string,
  chapterNumber: number
): Promise<{
  success: boolean;
  chapter: NovelChapter | null;
  totalChapters: number;
}> {
  try {
    const novel = await getNovelBySlug(slug);
    const chapter = await getNovelChapter(slug, chapterNumber);
    const totalChapters = novel?.chapter_count || 1;
    return { success: !!chapter, chapter, totalChapters };
  } catch (error) {
    return { success: false, chapter: null, totalChapters: 1 };
  }
}

export async function recordNovelReadAction(slug: string): Promise<{ success: boolean; newViews: number }> {
  try {
    const newViews = await incrementNovelViews(slug);
    return { success: true, newViews };
  } catch (error) {
    return { success: false, newViews: 0 };
  }
}
