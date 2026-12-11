import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { getUser, getProfile, createClient } from "@/core/clients/supabase-server";
import { getNeonProfile, type UserPlanTier } from "@/core/clients/neon-auth";
import { getQuantumKeys } from "@/core/clients/quantum-gateway";
import { computeUsageSummary } from "@/core/clients/usage-quota";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async () => {
  const user = await getUser();
  if (!user) {
    return apiError("Unauthorized", 401, "UNAUTHORIZED");
  }

  const supabase = createClient();
  const [profile, neonProfile, libraryRes, keysRes] = await Promise.all([
    getProfile(user.id).catch(() => null),
    getNeonProfile(user.id).catch(() => null),
    supabase.from("user_anime").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    getQuantumKeys(user.id).catch(() => ({ data: [], error: null })),
  ]);

  const tier: UserPlanTier =
    neonProfile?.plan_tier || (profile as any)?.plan_tier || "FREE";

  const summary = computeUsageSummary({
    tier,
    aiQueriesToday: 0,
    mangaGenerationsToday: 0,
    libraryItems: libraryRes.count || 0,
    activeApiKeys: keysRes.data?.length || 0,
  });

  return apiOk(summary);
});
