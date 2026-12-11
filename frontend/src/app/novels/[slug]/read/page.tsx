import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNovelBySlug, getNovelChapters, getNovelChapter } from "@/core/clients/novels";
import NovelReader from "@/components/features/novels/NovelReader";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { chapter?: string };
}): Promise<Metadata> {
  const novel = await getNovelBySlug(params.slug);
  const chapterNum = Number(searchParams?.chapter) || 1;
  const chapter = novel ? await getNovelChapter(params.slug, chapterNum) : null;

  if (!novel) return { title: "Chapter Not Found — AniVerse" };

  return {
    title: `${chapter?.title || `Chapter ${chapterNum}`} — ${novel.title} — AniVerse Reader`,
    description: `Read ${chapter?.title || `Chapter ${chapterNum}`} of ${novel.title} by ${novel.author} on AniVerse.`,
  };
}

export default async function NovelReaderPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { chapter?: string };
}) {
  const novel = await getNovelBySlug(params.slug);
  if (!novel) notFound();

  const chapterNum = Math.max(1, Number(searchParams?.chapter) || 1);
  const allChapters = await getNovelChapters(params.slug);
  let currentChapter = allChapters.find((c) => c.chapter_number === chapterNum);

  if (!currentChapter) {
    currentChapter = allChapters[0];
  }

  if (!currentChapter) notFound();

  return (
    <NovelReader
      novel={novel}
      chapter={currentChapter}
      allChapters={allChapters}
    />
  );
}
