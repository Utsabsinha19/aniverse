"use client";

import Link from "next/link";
import Image from "next/image";
import type { Novel } from "@/core/clients/novels";

interface NovelCardProps {
  novel: Novel;
}

export default function NovelCard({ novel }: NovelCardProps) {
  const licenseBadgeClass = {
    PUBLIC_DOMAIN: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    CREATIVE_COMMONS: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
    OPEN_WEB_SERIAL: "bg-purple-500/10 text-purple-400 border-purple-500/30",
    OPEN_SOURCE: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  }[novel.license_type] || "bg-zinc-500/10 text-zinc-400 border-zinc-500/30";

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/70 p-5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.18)]">
      {/* Dynamic Ambient Background Glow */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${novel.cover_gradient} opacity-20 transition-opacity duration-300 group-hover:opacity-35`}
      />

      {/* Card Header & Badges */}
      <div className="relative z-10">
        {/* Title-Matched Cover Artwork */}
        <div className="relative mb-4 aspect-[16/9] w-full overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
          <Image
            src={novel.cover_url || `/images/novels/${novel.slug}.svg`}
            alt={novel.title}
            fill
            unoptimized
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${licenseBadgeClass}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {novel.license_type.replace(/_/g, " ")}
          </span>
          <div className="flex items-center gap-1 text-xs font-medium text-amber-300">
            <span>★</span>
            <span>{novel.rating.toFixed(2)}</span>
            <span className="text-zinc-500">•</span>
            <span className="text-zinc-400">{novel.chapter_count} Ch</span>
          </div>
        </div>

        {/* Title & Native Title */}
        <h3 className="line-clamp-1 text-lg font-bold text-white transition-colors group-hover:text-cyan-300">
          {novel.title}
        </h3>
        {novel.title_original && novel.title_original !== novel.title && (
          <p className="line-clamp-1 text-xs font-medium text-zinc-400 mt-0.5">
            {novel.title_original}
          </p>
        )}
        <p className="text-xs text-cyan-400/90 font-medium mt-1">By {novel.author}</p>

        {/* Atmospheric Vibe */}
        {novel.vibe && (
          <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-white/5 bg-black/40 px-2.5 py-1 text-xs text-zinc-300">
            <span className="text-cyan-400">⚡ Vibe:</span>
            <span className="line-clamp-1 italic text-zinc-300">{novel.vibe}</span>
          </div>
        )}

        {/* Synopsis snippet */}
        <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-zinc-300/80">
          {novel.synopsis}
        </p>

        {/* Genre Tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {novel.genres.slice(0, 3).map((g) => (
            <span
              key={g}
              className="rounded-md border border-white/5 bg-white/5 px-2 py-0.5 text-[11px] text-zinc-400"
            >
              {g}
            </span>
          ))}
          {novel.genres.length > 3 && (
            <span className="text-[10px] text-zinc-500 self-center">
              +{novel.genres.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Card Footer / Actions */}
      <div className="relative z-10 mt-5 flex items-center justify-between border-t border-white/10 pt-4">
        <span className="text-xs text-zinc-500">
          👁 {(novel.view_count || 0).toLocaleString()} reads
        </span>
        <div className="flex items-center gap-2">
          <Link
            href={`/novels/${novel.slug}`}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            Overview
          </Link>
          <Link
            href={`/novels/${novel.slug}/read`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 transition-all hover:brightness-110"
          >
            <span>Read Ch. 1</span>
            <span className="transition-transform group-hover:translate-x-0.5">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
