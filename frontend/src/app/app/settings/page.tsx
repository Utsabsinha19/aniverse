import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser, getProfile, createClient } from "@/core/clients/supabase-server";
import { getNeonProfile, type UserPlanTier } from "@/core/clients/neon-auth";
import { getQuantumKeys } from "@/core/clients/quantum-gateway";
import { computeUsageSummary } from "@/core/clients/usage-quota";
import SettingsClient from "@/components/features/profile/SettingsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Account Settings — AniVerse",
  description: "Manage your AniVerse SaaS subscription, API keys, usage quotas, and data export.",
};

export default async function SettingsPage({
  searchParams,
}: {
  searchParams?: { checkout?: string };
}) {
  const user = await getUser();
  if (!user) {
    redirect("/login?callbackUrl=/app/settings");
  }

  const supabase = createClient();
  const [profile, neonProfile, libraryRes, keysRes] = await Promise.all([
    getProfile(user.id).catch(() => null),
    getNeonProfile(user.id).catch(() => null),
    supabase.from("user_anime").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    getQuantumKeys(user.id).catch(() => ({ data: [], error: null })),
  ]);

  const planTier: UserPlanTier =
    neonProfile?.plan_tier || (profile as any)?.plan_tier || "FREE";
  const planStatus = neonProfile?.plan_status || "ACTIVE";
  const initialKeys = keysRes.data || [];

  const usage = computeUsageSummary({
    tier: planTier,
    aiQueriesToday: 0,
    mangaGenerationsToday: 0,
    libraryItems: libraryRes.count || 0,
    activeApiKeys: initialKeys.length,
  });

  return (
    <main className="container-page py-10 space-y-6">
      <div>
        <p className="eyebrow mb-1">Workspace</p>
        <h1 className="font-display text-4xl text-ink">Account &amp; Billing Settings</h1>
        <p className="mt-1 text-sm text-ink-dim">
          Signed in as <span className="text-ink font-medium">{user.email}</span>
        </p>
      </div>

      <SettingsClient
        userId={user.id}
        email={user.email || ""}
        displayName={neonProfile?.display_name || profile?.display_name || "Member"}
        username={neonProfile?.username || profile?.username || "aniverse-user"}
        planTier={planTier}
        planStatus={planStatus}
        libraryCount={libraryRes.count || 0}
        usage={usage}
        initialKeys={initialKeys}
        checkoutStatus={searchParams?.checkout}
      />
    </main>
  );
}
