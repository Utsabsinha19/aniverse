"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createGuildAction } from "@/app/actions/guild";

export default function CreateGuildPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [bannerUrl, setBannerUrl] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await createGuildAction({
        name: name.trim(),
        description: description.trim(),
        banner_url: bannerUrl.trim() || undefined,
        is_private: isPrivate,
      });

      if (res.success && res.guild) {
        router.push(`/guilds/${res.guild.id}`);
      }
    } catch (err: any) {
      setError(err.message || "Failed to create guild. Ensure you are signed in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page max-w-2xl py-12">
      <Link
        href="/guilds"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 mb-6 transition-colors"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Guilds
      </Link>

      <div className="rounded-3xl border border-slate-800/80 bg-slate-900/60 p-8 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-800/80 pb-6 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-pink-600 to-purple-600 text-2xl shadow-lg shadow-pink-600/30">
            ⚔️
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-100">Found a New Guild</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Establish an anime community, organize watch parties, and build collective watchlists.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-rose-950/40 p-4 text-xs text-rose-300 border border-rose-800/40 flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Guild Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Straw Hat Pirates, Jujutsu High, survey corps"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What makes your guild unique? What anime genres do you focus on?"
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Banner Image URL (Optional)
            </label>
            <input
              type="url"
              value={bannerUrl}
              onChange={(e) => setBannerUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-pink-500 focus:outline-none focus:ring-1 focus:ring-pink-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-slate-800/80 bg-slate-950/40 p-4">
            <input
              type="checkbox"
              id="isPrivate"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-pink-600 focus:ring-pink-500"
            />
            <label htmlFor="isPrivate" className="text-xs text-slate-300 select-none cursor-pointer">
              <span className="font-semibold text-slate-200">Private Guild</span> — Membership is restricted by invite or approval.
            </label>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-4">
            <Link
              href="/guilds"
              className="rounded-xl border border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 px-7 py-2.5 text-xs font-bold text-white shadow-xl shadow-pink-600/30 hover:from-pink-500 hover:to-purple-500 active:scale-95 disabled:opacity-50 transition-all"
            >
              {loading ? "Founding..." : "Create Guild"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
