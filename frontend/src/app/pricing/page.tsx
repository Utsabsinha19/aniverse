import type { Metadata } from "next";
import { getUser, getProfile } from "@/core/clients/supabase-server";
import { getNeonProfile, type UserPlanTier } from "@/core/clients/neon-auth";
import PricingClient from "@/components/features/pricing/PricingClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pricing & Plans — AniVerse",
  description:
    "Compare AniVerse SaaS plans from Free Scout to Studio Creator. Transparent pricing, AI quotas, and enterprise SLA.",
};

export default async function PricingPage() {
  let user: Awaited<ReturnType<typeof getUser>> = null;
  try {
    user = await getUser();
  } catch {
    user = null;
  }

  let currentTier: UserPlanTier = "FREE";
  if (user) {
    const neonProf = await getNeonProfile(user.id).catch(() => null);
    if (neonProf?.plan_tier) {
      currentTier = neonProf.plan_tier;
    } else {
      const supProf = await getProfile(user.id).catch(() => null);
      if ((supProf as any)?.plan_tier) {
        currentTier = (supProf as any).plan_tier;
      }
    }
  }

  return (
    <main className="container-page py-12">
      <PricingClient isAuthenticated={Boolean(user)} currentTier={currentTier} />
    </main>
  );
}
