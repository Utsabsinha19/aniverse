import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getNovelBySlug, getNovelChapters } from "@/core/clients/novels";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const novel = await getNovelBySlug(params.slug);
  if (!novel) return { title: "Novel Not Found — AniVerse" };

  return {
    title: `${novel.title} — Open Source Novel — AniVerse`,
    description: novel.synopsis.slice(0, 160),
    openGraph: {
      title: `${novel.title} by ${novel.author}`,
      description: novel.synopsis.slice(0, 160),
      type: "article",
    },
  };
}

export default async function NovelDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const novel = await getNovelBySlug(params.slug);
  if (!novel) notFound();

  const chapters = await getNovelChapters(params.slug);

  return (
    <div className="relative min-h-screen bg-black pb-24 pt-6">
      {/* Dynamic Ambient Background */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-[550px] bg-gradient-to-b ${novel.cover_gradient} opacity-20 blur-[130px]`}
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/novels" className="hover:text-cyan-400 transition-colors">
            Novels
          </Link>
          <span>/</span>
          <span className="text-zinc-200">{novel.title}</span>
        </nav>

        {/* Hero Banner Card */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/80 p-6 backdrop-blur-2xl md:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            {/* Cover Artwork */}
            <div className="relative aspect-[16/9] md:aspect-[4/3] w-full md:w-72 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-xl">
              <Image
                src={novel.cover_url || `/images/novels/${novel.slug}.svg`}
                alt={novel.title}
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 288px"
                className="object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-0.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                  {novel.license_type.replace(/_/g, " ")}
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-zinc-400">
                  {novel.status}
                </span>
                <div className="flex items-center gap-1 text-xs font-semibold text-amber-300">
                  <span>★</span>
                  <span>{novel.rating.toFixed(2)}</span>
                </div>
              </div>

              <h1 className="mt-3 text-3xl font-black tracking-tight text-white md:text-4xl lg:text-5xl">
                {novel.title}
              </h1>

              {novel.title_original && novel.title_original !== novel.title && (
                <p className="mt-1 text-sm font-medium text-zinc-400">
                  Original Title: <span className="text-zinc-200">{novel.title_original}</span>
                </p>
              )}

              <p className="mt-2 text-sm text-cyan-400 font-medium">
                Author: <span className="text-zinc-200 font-semibold">{novel.author}</span>
              </p>

              {/* License Details Pill */}
              <div className="mt-4 rounded-xl border border-white/5 bg-black/40 p-3 text-xs text-zinc-300">
                <span className="font-semibold text-cyan-400">📜 License:</span> {novel.license}
              </div>

              {/* Vibe Pill */}
              {novel.vibe && (
                <div className="mt-2 flex items-center gap-2 rounded-xl border border-white/5 bg-black/40 p-3 text-xs text-zinc-300">
                  <span className="font-semibold text-cyan-400">⚡ Atmospheric Vibe:</span>
                  <span className="italic">{novel.vibe}</span>
                </div>
              )}

              {/* Genres */}
              <div className="mt-4 flex flex-wrap gap-2">
                {novel.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="flex w-full flex-col gap-3 rounded-2xl border border-white/10 bg-black/60 p-5 md:w-64">
              <div className="text-center">
                <p className="text-2xl font-black text-white">{novel.chapter_count}</p>
                <p className="text-xs text-zinc-400">Total Chapters / Sections</p>
              </div>
              <div className="text-center border-t border-white/5 pt-2">
                <p className="text-lg font-bold text-cyan-400">
                  {(novel.view_count || 0).toLocaleString()}
                </p>
                <p className="text-xs text-zinc-400">Total Platform Reads</p>
              </div>

              <Link
                href={`/novels/${novel.slug}/read?chapter=1`}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition-all hover:brightness-110"
              >
                <span>Read Chapter 1</span>
                <span>→</span>
              </Link>
            </div>
          </div>

          {/* In-Depth Synopsis */}
          <div className="mt-8 border-t border-white/10 pt-6">
            <h2 className="text-lg font-bold text-white">Synopsis & Premise</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">
              {novel.synopsis}
            </p>
          </div>

          {/* AniVerse Integration & Anime Highlights */}
          {novel.highlights && (
            <div className="mt-6 rounded-2xl border border-cyan-500/20 bg-cyan-950/20 p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                ⭐ AniVerse Cultural & Anime Highlights
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                {novel.highlights}
              </p>
            </div>
          )}
        </section>

        {/* Chapters Table of Contents */}
        <section className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span>📖</span> Table of Contents ({chapters.length} Available)
            </h2>
            <Link
              href={`/novels/${novel.slug}/read?chapter=1`}
              className="text-xs font-semibold text-cyan-400 hover:underline"
            >
              Start from beginning →
            </Link>
          </div>

          <div className="space-y-2">
            {chapters.map((ch) => (
              <Link
                key={ch.id}
                href={`/novels/${novel.slug}/read?chapter=${ch.chapter_number}`}
                className="group flex items-center justify-between rounded-xl border border-white/5 bg-zinc-950/60 p-4 transition-all hover:border-cyan-500/40 hover:bg-white/5"
              >
                <div>
                  <h4 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
                    {ch.title}
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Chapter {ch.chapter_number} • {ch.word_count || 350} words
                  </p>
                </div>
                <span className="text-xs font-semibold text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  Read →
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
