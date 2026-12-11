"use client";

import { useState, useMemo } from "react";
import type { Novel, NovelFilter } from "@/core/clients/novels";
import NovelCard from "./NovelCard";
import NovelFilterBar from "./NovelFilterBar";

interface NovelDirectoryProps {
  initialNovels: Novel[];
}

export default function NovelDirectory({ initialNovels }: NovelDirectoryProps) {
  const [filter, setFilter] = useState<NovelFilter>({
    licenseType: "ALL",
    sortBy: "rating",
  });

  // Extract all unique genres from catalog
  const allGenres = useMemo(() => {
    const set = new Set<string>();
    initialNovels.forEach((n) => n.genres.forEach((g) => set.add(g)));
    return Array.from(set).sort();
  }, [initialNovels]);

  // Apply real-time client filtering
  const filteredNovels = useMemo(() => {
    let list = [...initialNovels];

    if (filter.licenseType && filter.licenseType !== "ALL") {
      list = list.filter((n) => n.license_type === filter.licenseType);
    }

    if (filter.genre) {
      const g = filter.genre.toLowerCase();
      list = list.filter((n) =>
        n.genres.some((genre) => genre.toLowerCase().includes(g))
      );
    }

    if (filter.searchQuery) {
      const q = filter.searchQuery.toLowerCase().trim();
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          (n.title_original && n.title_original.toLowerCase().includes(q)) ||
          n.author.toLowerCase().includes(q) ||
          n.synopsis.toLowerCase().includes(q) ||
          n.genres.some((genre) => genre.toLowerCase().includes(q))
      );
    }

    if (filter.sortBy) {
      switch (filter.sortBy) {
        case "rating":
          list.sort((a, b) => b.rating - a.rating);
          break;
        case "views":
          list.sort((a, b) => b.view_count - a.view_count);
          break;
        case "chapters":
          list.sort((a, b) => b.chapter_count - a.chapter_count);
          break;
        case "title":
          list.sort((a, b) => a.title.localeCompare(b.title));
          break;
      }
    }

    return list;
  }, [initialNovels, filter]);

  return (
    <div className="flex flex-col gap-6">
      {/* Filter and Search Bar */}
      <NovelFilterBar
        filter={filter}
        onFilterChange={setFilter}
        allGenres={allGenres}
      />

      {/* Results Header / Stats Count */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-semibold text-zinc-400">
          Showing <span className="text-cyan-400 font-bold">{filteredNovels.length}</span>{" "}
          of {initialNovels.length} open-source & public domain titles
        </p>
        {(filter.searchQuery || filter.genre || (filter.licenseType && filter.licenseType !== "ALL")) && (
          <button
            onClick={() => setFilter({ licenseType: "ALL", sortBy: "rating" })}
            className="text-xs text-cyan-400 underline decoration-cyan-500/40 underline-offset-4 hover:text-cyan-300"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Grid of Novels */}
      {filteredNovels.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredNovels.map((novel) => (
            <NovelCard key={novel.id} novel={novel} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-zinc-950/40 p-12 text-center">
          <span className="text-4xl mb-3">📖</span>
          <h3 className="text-lg font-bold text-white">No matching novels found</h3>
          <p className="mt-1 max-w-sm text-xs text-zinc-400">
            Try adjusting your search terms, changing the license category, or clearing filters.
          </p>
          <button
            onClick={() => setFilter({ licenseType: "ALL", sortBy: "rating" })}
            className="mt-4 rounded-xl bg-cyan-500/20 px-4 py-2 text-xs font-semibold text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/30"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}
