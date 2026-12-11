"use client";

import { useState } from "react";
import { GuildWatchlistEntry } from "@/core/clients/guilds";
import { handleAddAnimeToWatchlist, handleVoteWatchlist } from "@/app/actions/guilds";
import { getAnimeById } from "@/core/clients/jikan";
import Image from "next/image";
import Link from "next/link";

interface GuildWatchlistProps {
  guildId: string;
  initialEntries: GuildWatchlistEntry[];
}

export default function GuildWatchlist({ guildId, initialEntries }: GuildWatchlistProps) {
  const [entries, setEntries] = useState(initialEntries);
  const [isAdding, setIsAdding] = useState(false);
  const [malIdInput, setMalIdInput] = useState("");

  async function onAddAnime() {
    const malId = parseInt(malIdInput);
    if (isNaN(malId)) return;

    setIsAdding(true);
    try {
      await handleAddAnimeToWatchlist(guildId, malId);
      // In a real app, we'd refresh the list or optimistically add
      setEntries(prev => [...prev, { id: 'temp', guild_id: guildId, mal_id: malId, vote_count: 1, added_by: null, created_at: new Date().toISOString() }]);
      setMalIdInput("");
    } catch (err) {
      alert("Failed to add anime to watchlist");
    } finally {
      setIsAdding(false);
    }
  }

  async function onVote(malId: number) {
    try {
      await handleVoteWatchlist(guildId, malId);
      setEntries(prev => prev.map(e => e.mal_id === malId ? { ...e, vote_count: e.vote_count + 1 } : e));
    } catch (err) {
      alert("Failed to vote");
    }
  }

  return (
    <div className="flex flex-col h-full bg-void/40 rounded-2xl border border-line overflow-hidden">
      <div className="p-4 border-b border-line bg-void/60 flex items-center justify-between">
        <h3 className="font-display text-sm uppercase tracking-wider text-ink font-bold">
          Collaborative Watchlist
        </h3>
      </div>

      <div className="p-4 space-y-4">
        {/* Add Anime Form */}
        <form onSubmit={(e) => { e.preventDefault(); onAddAnime(); }} className="flex gap-2">
          <input
            type="number"
            value={malIdInput}
            onChange={(e) => setMalIdInput(e.target.value)}
            placeholder="MAL ID (e.g. 5114)"
            className="flex-1 rounded-lg border border-line bg-void px-3 py-2 text-xs text-ink placeholder:text-ink-faint focus:border-cyan outline-none"
          />
          <button
            type="submit"
            disabled={isAdding || !malIdInput}
            className="rounded-lg bg-cyan px-3 py-2 text-xs font-bold text-void transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
          >
            Add
          </button>
        </form>

        {/* Watchlist Items */}
        <div className="space-y-2">
          {entries.length === 0 ? (
            <p className="text-center py-8 text-xs text-ink-dim">No anime added to the watchlist yet.</p>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between rounded-xl border border-line bg-panel p-3 transition-colors hover:border-cyan/40"
              >
                <Link href={`/anime/${entry.mal_id}`} className="flex items-center gap-3 overflow-hidden">
                  <div className="relative h-10 w-7 overflow-hidden rounded border border-line bg-void shrink-0">
                     <div className="absolute inset-0 bg-gradient-to-br from-cyan/20 to-pink/20" />
                  </div>
                  <span className="text-xs font-medium text-ink truncate">Anime #{entry.mal_id}</span>
                </Link>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[11px] text-ink-dim">
                    {entry.vote_count} votes
                  </span>
                  <button
                    onClick={() => onVote(entry.mal_id)}
                    className="rounded-lg border border-line bg-void px-2 py-1 text-[10px] font-bold text-cyan hover:bg-cyan/10 transition-colors"
                  >
                    ▲ Vote
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
