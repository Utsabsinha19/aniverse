import type { UserPlanTier } from "@/core/clients/neon-auth";

export interface TierQuotaLimits {
  aiQueriesPerDay: number | null; // null = unlimited
  mangaGenerationsPerDay: number | null;
  apiRequestsPerMinute: number;
  maxApiKeys: number;
}

export interface UsageSummary {
  tier: UserPlanTier;
  limits: TierQuotaLimits;
  used: {
    aiQueriesToday: number;
    mangaGenerationsToday: number;
    libraryItems: number;
    activeApiKeys: number;
  };
  percentages: {
    aiQueries: number;
    mangaGenerations: number;
    apiKeys: number;
  };
}

export const TIER_QUOTA_LIMITS: Record<UserPlanTier, TierQuotaLimits> = {
  FREE: {
    aiQueriesPerDay: 12,
    mangaGenerationsPerDay: 12,
    apiRequestsPerMinute: 30,
    maxApiKeys: 1,
  },
  OTAKU_PRO: {
    aiQueriesPerDay: null,
    mangaGenerationsPerDay: null,
    apiRequestsPerMinute: 120,
    maxApiKeys: 3,
  },
  KAIJU_ELITE: {
    aiQueriesPerDay: null,
    mangaGenerationsPerDay: null,
    apiRequestsPerMinute: 600,
    maxApiKeys: 10,
  },
  STUDIO_CREATOR: {
    aiQueriesPerDay: null,
    mangaGenerationsPerDay: null,
    apiRequestsPerMinute: 10000,
    maxApiKeys: 50,
  },
};

export function computeUsageSummary(params: {
  tier: UserPlanTier;
  aiQueriesToday: number;
  mangaGenerationsToday: number;
  libraryItems: number;
  activeApiKeys: number;
}): UsageSummary {
  const limits = TIER_QUOTA_LIMITS[params.tier] || TIER_QUOTA_LIMITS.FREE;

  const pct = (used: number, max: number | null) => {
    if (max === null || max <= 0) return 0;
    return Math.min(100, Math.round((used / max) * 100));
  };

  return {
    tier: params.tier,
    limits,
    used: {
      aiQueriesToday: params.aiQueriesToday,
      mangaGenerationsToday: params.mangaGenerationsToday,
      libraryItems: params.libraryItems,
      activeApiKeys: params.activeApiKeys,
    },
    percentages: {
      aiQueries: pct(params.aiQueriesToday, limits.aiQueriesPerDay),
      mangaGenerations: pct(params.mangaGenerationsToday, limits.mangaGenerationsPerDay),
      apiKeys: pct(params.activeApiKeys, limits.maxApiKeys),
    },
  };
}
