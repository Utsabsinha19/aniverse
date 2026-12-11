import { describe, it, expect } from "vitest";
import { computeUsageSummary } from "./usage-quota";

describe("usage-quota", () => {
  it("computes percentages for FREE tier limits", () => {
    const summary = computeUsageSummary({
      tier: "FREE",
      aiQueriesToday: 6,
      mangaGenerationsToday: 12,
      libraryItems: 42,
      activeApiKeys: 1,
    });

    expect(summary.limits.aiQueriesPerDay).toBe(12);
    expect(summary.percentages.aiQueries).toBe(50);
    expect(summary.percentages.mangaGenerations).toBe(100);
    expect(summary.percentages.apiKeys).toBe(100);
  });

  it("treats paid tiers as unlimited for AI and Manga queries", () => {
    const summary = computeUsageSummary({
      tier: "STUDIO_CREATOR",
      aiQueriesToday: 500,
      mangaGenerationsToday: 250,
      libraryItems: 100,
      activeApiKeys: 5,
    });

    expect(summary.limits.aiQueriesPerDay).toBeNull();
    expect(summary.percentages.aiQueries).toBe(0);
    expect(summary.limits.apiRequestsPerMinute).toBe(10000);
    expect(summary.percentages.apiKeys).toBe(10);
  });
});
