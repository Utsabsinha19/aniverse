"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SAMPLE_ANIME_SCENES, VisualSearchResult } from "@/core/clients/vision";

export default function VisionSearchPage() {
  const [loading, setLoading] = useState(false);
  const [selectedScene, setSelectedScene] = useState<string>(SAMPLE_ANIME_SCENES[0].id);
  const [results, setResults] = useState<VisualSearchResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (sceneIdOrQuery: string) => {
    setLoading(true);
    setError(null);
    setSelectedScene(sceneIdOrQuery);

    try {
      const res = await fetch(`/api/vision/search?scene=${encodeURIComponent(sceneIdOrQuery)}`);
      const data = await res.json();
      if (res.ok && data.results) {
        setResults(data.results);
      } else {
        setError(data.error || "Recognition failed");
      }
    } catch (err: any) {
      setError(err.message || "Failed to search visual scene");
    } finally {
      setLoading(false);
    }
  };

  // Run initial recognition on load
  React.useEffect(() => {
    handleSearch(SAMPLE_ANIME_SCENES[0].id);
  }, []);

  return (
    <div className="container-page py-10">
      {/* Header */}
      <div className="mb-10 text-center sm:text-left">
        <p className="eyebrow mb-1.5 text-cyan-400">Multi-Modal Vision Engine</p>
        <h1 className="font-display text-4xl font-extrabold tracking-wide text-slate-100">
          AniVerse Vision
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Drop in a screenshot or video frame. Our CLIP neural network matches 512-dimensional visual vectors against millions of anime frames to pinpoint the exact title, episode number, and timestamp.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input / Scene selector (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Dropzone Simulation */}
          <div className="relative rounded-3xl border-2 border-dashed border-slate-700/80 bg-slate-900/50 p-8 text-center backdrop-blur-xl transition-all hover:border-pink-500/60 group">
            <div className="flex flex-col items-center justify-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-pink-600/20 to-cyan-600/20 text-3xl border border-slate-700 group-hover:scale-110 transition-transform">
                📸
              </div>
              <h3 className="font-bold text-slate-200 text-base">Drop Screenshot Here</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Supports PNG, JPG, WebP frames up to 10MB. Automatically vectorized at the edge.
              </p>
            </div>
          </div>

          {/* Quick Scene Presets */}
          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Or Try a Benchmark Scene (1-Click)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SAMPLE_ANIME_SCENES.map((scene) => (
                <button
                  key={scene.id}
                  onClick={() => handleSearch(scene.id)}
                  disabled={loading}
                  className={`group relative flex flex-col overflow-hidden rounded-xl border text-left p-2.5 transition-all ${
                    selectedScene === scene.id
                      ? "border-pink-500 bg-pink-950/20 ring-1 ring-pink-500"
                      : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={scene.thumbnail_url}
                    alt={scene.label}
                    className="h-20 w-full object-cover rounded-lg mb-2 opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                  <p className="font-semibold text-xs text-slate-200 truncate">{scene.title}</p>
                  <p className="text-[11px] text-slate-500 truncate">{scene.label}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Identification HUD (7 cols) */}
        <div className="lg:col-span-7">
          {error && (
            <div className="mb-6 rounded-2xl bg-rose-950/40 p-4 text-xs text-rose-300 border border-rose-800/50">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex h-96 flex-col items-center justify-center rounded-3xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl text-center p-8">
              <div className="h-10 w-10 rounded-full border-2 border-pink-500 border-t-transparent animate-spin mb-4" />
              <p className="text-sm font-semibold text-slate-300">Vectorizing Frame & Matching pgvector HNSW Index...</p>
              <p className="text-xs text-slate-500 mt-1">Comparing 512-dimensional CLIP cosine similarity</p>
            </div>
          ) : results && results.length > 0 ? (
            <div className="space-y-6">
              {/* Primary Match Highlight */}
              {(() => {
                const primary = results[0];
                return (
                  <div className="relative overflow-hidden rounded-3xl border border-pink-500/40 bg-gradient-to-br from-slate-900/90 to-purple-950/40 p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-pink-500/10">
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/30">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                        {primary.similarity}% Vector Match
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        MAL ID: #{primary.mal_id}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-6 items-start">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={primary.image_url}
                        alt={primary.anime_title}
                        className="w-full sm:w-48 h-36 object-cover rounded-2xl border border-slate-700/60 shadow-lg shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        <h2 className="font-display text-2xl font-bold text-slate-100 truncate">
                          {primary.anime_title}
                        </h2>

                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <span className="rounded-lg bg-pink-950/60 px-3 py-1 text-xs font-semibold text-pink-300 border border-pink-800/50">
                            Episode {primary.episode_number}
                          </span>
                          <span className="rounded-lg bg-cyan-950/60 px-3 py-1 text-xs font-mono font-semibold text-cyan-300 border border-cyan-800/50">
                            ⏱ Timestamp: {primary.timestamp_formatted}
                          </span>
                        </div>

                        {/* Watch Links */}
                        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-3">
                          <span className="text-xs text-slate-400 font-medium">Watch On:</span>
                          {primary.streaming_sources?.map((s) => (
                            <a
                              key={s.platform}
                              href={s.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-pink-500 hover:text-pink-300 transition-colors"
                            >
                              {s.platform} ↗
                            </a>
                          ))}
                          <Link
                            href={`/anime/${primary.mal_id}`}
                            className="rounded-lg bg-pink-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-pink-600/20 hover:bg-pink-500 transition-colors"
                          >
                            Anime Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Secondary Candidate Matches */}
              {results.length > 1 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
                    Alternative Candidates
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {results.slice(1).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/50 p-3"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image_url}
                          alt={item.anime_title}
                          className="h-16 w-24 object-cover rounded-xl border border-slate-800 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-xs font-bold text-slate-200">{item.anime_title}</p>
                          <p className="text-[11px] text-slate-400">Ep {item.episode_number} · {item.timestamp_formatted}</p>
                          <span className="text-[10px] font-mono text-cyan-400">{item.similarity}% Confidence</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex h-96 flex-col items-center justify-center rounded-3xl border border-slate-800/80 bg-slate-900/60 p-8 text-center text-slate-400 text-sm">
              Select or upload a scene to see recognition results.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
