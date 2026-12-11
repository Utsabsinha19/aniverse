"use client";

import type { LicenseType, NovelFilter } from "@/core/clients/novels";

interface NovelFilterBarProps {
  filter: NovelFilter;
  onFilterChange: (newFilter: NovelFilter) => void;
  allGenres: string[];
}

const LICENSE_TABS: { label: string; value: LicenseType | "ALL" }[] = [
  { label: "All Literature", value: "ALL" },
  { label: "Public Domain", value: "PUBLIC_DOMAIN" },
  { label: "Creative Commons", value: "CREATIVE_COMMONS" },
  { label: "Open Web Serial", value: "OPEN_WEB_SERIAL" },
];

export default function NovelFilterBar({
  filter,
  onFilterChange,
  allGenres,
}: NovelFilterBarProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-zinc-950/60 p-4 backdrop-blur-xl md:p-5">
      {/* Search Input & Sort Controls */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <input
            type="text"
            value={filter.searchQuery || ""}
            onChange={(e) => onFilterChange({ ...filter, searchQuery: e.target.value })}
            placeholder="Search novels by title, author, genre, or premise..."
            className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-2.5 pl-10 text-sm text-white placeholder-zinc-500 transition-colors focus:border-cyan-500/60 focus:outline-none focus:ring-1 focus:ring-cyan-500/50"
          />
          <svg
            className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {filter.searchQuery && (
            <button
              onClick={() => onFilterChange({ ...filter, searchQuery: "" })}
              className="absolute right-3 top-2.5 rounded-full p-1 text-xs text-zinc-400 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        {/* Sort and Genre Dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={filter.genre || ""}
            onChange={(e) =>
              onFilterChange({ ...filter, genre: e.target.value || undefined })
            }
            aria-label="Filter by genre"
            className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors focus:border-cyan-500 focus:outline-none"
          >
            <option value="">All Genres</option>
            {allGenres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={filter.sortBy || "rating"}
            onChange={(e) =>
              onFilterChange({
                ...filter,
                sortBy: e.target.value as NovelFilter["sortBy"],
              })
            }
            aria-label="Sort novels by"
            className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors focus:border-cyan-500 focus:outline-none"
          >
            <option value="rating">★ Highest Rated</option>
            <option value="views">👁 Most Popular</option>
            <option value="chapters">📚 Most Chapters</option>
            <option value="title">🔤 Title (A–Z)</option>
          </select>
        </div>
      </div>

      {/* License Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-t border-white/5 pt-3">
        <span className="text-xs font-semibold text-zinc-500 mr-1">License:</span>
        {LICENSE_TABS.map((tab) => {
          const active = (filter.licenseType || "ALL") === tab.value;
          return (
            <button
              key={tab.value}
              onClick={() => onFilterChange({ ...filter, licenseType: tab.value })}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                active
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/20"
                  : "bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200 border border-white/5"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
