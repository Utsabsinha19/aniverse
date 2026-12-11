import type { Metadata } from "next";
import Link from "next/link";
import { getNovels, getFeaturedNovels } from "@/core/clients/novels";
import NovelDirectory from "@/components/features/novels/NovelDirectory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Open Source Novels & Light Literature — AniVerse V25",
  description:
    "Explore the AniVerse open-source novels catalog. Featuring 12 complete Creative Commons, public domain, and author-authorized web serials and classics.",
  openGraph: {
    title: "Open Source Novels & Light Literature — AniVerse V25",
    description:
      "Read legally free, community-curated web novels, progression fantasy, and Japanese literary classics on AniVerse.",
    type: "website",
  },
};

export default async function NovelsPage() {
  const [novels, featured] = await Promise.all([getNovels(), getFeaturedNovels()]);

  return (
    <div className="relative min-h-screen bg-black pb-24 pt-6">
      {/* Ambient background glow effects */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-cyan-600/10 blur-[140px]" />
      <div className="pointer-events-none absolute top-96 right-0 -z-10 h-[400px] w-[500px] rounded-full bg-purple-600/10 blur-[130px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.07] to-transparent p-6 backdrop-blur-2xl md:p-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-300">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            AniVerse V25 Open Literature Archive
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Open Source <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">Web Novels</span> & Classics
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300/90 sm:text-base">
            Discover a curated archive of legally free, open-source, Creative Commons, and public domain web serials and light literature. Optimized for multi-theme reading, customizable typography, and browser audio narration.
          </p>

          {/* Quick Metrics Bar */}
          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
            <div>
              <p className="text-2xl font-black text-white">12</p>
              <p className="text-xs text-zinc-400">Open Source Novels</p>
            </div>
            <div>
              <p className="text-2xl font-black text-cyan-400">100% Free</p>
              <p className="text-xs text-zinc-400">Public Domain & CC</p>
            </div>
            <div>
              <p className="text-2xl font-black text-indigo-400">Web Reader</p>
              <p className="text-xs text-zinc-400">Themes & Auto-Scroll</p>
            </div>
            <div>
              <p className="text-2xl font-black text-emerald-400">Audio TTS</p>
              <p className="text-xs text-zinc-400">Browser Voice Narration</p>
            </div>
          </div>
        </section>

        {/* Featured Spotlight Section */}
        {featured.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>⭐</span> Featured Community Favorites
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((n) => (
                <Link
                  key={n.id}
                  href={`/novels/${n.slug}`}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/70 p-4 backdrop-blur-xl transition-all hover:border-cyan-500/50 hover:-translate-y-1"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${n.cover_gradient} opacity-25 group-hover:opacity-40 transition-opacity`}
                  />
                  <div className="relative z-10">
                    <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">
                      {n.license_type.replace(/_/g, " ")}
                    </span>
                    <h3 className="line-clamp-1 font-bold text-white text-base mt-1 group-hover:text-cyan-300">
                      {n.title}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">By {n.author}</p>
                    <p className="line-clamp-2 text-xs text-zinc-300/80 mt-2">{n.synopsis}</p>
                  </div>
                  <div className="relative z-10 mt-4 flex items-center justify-between text-xs text-zinc-400 border-t border-white/5 pt-2">
                    <span>★ {n.rating.toFixed(2)}</span>
                    <span className="font-semibold text-cyan-400 group-hover:underline">Read Now →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Complete Catalog Directory */}
        <section className="mt-12">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <span>📚</span> Complete Literature Catalog
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Filter by license, genre, or search by keywords to start reading immediately.
            </p>
          </div>

          <NovelDirectory initialNovels={novels} />
        </section>
      </div>
    </div>
  );
}
