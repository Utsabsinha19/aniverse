import { z } from "zod";
import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { getUser } from "@/core/clients/supabase-server";
import { PLAN_TIERS, type UserPlanTier } from "@/core/clients/neon-auth";
import {
  createStripeCheckoutSession,
  getStripePriceId,
  isStripeConfigured,
} from "@/core/clients/stripe-billing";
import { getSiteUrl } from "@/core/utils/site-url";

export const dynamic = "force-dynamic";

const checkoutSchema = z.object({
  plan_tier: z.enum(["FREE", "OTAKU_PRO", "KAIJU_ELITE", "STUDIO_CREATOR"]),
  billing_cycle: z.enum(["monthly", "annual"]).default("annual"),
});

export const POST = withApiHandler(async (req: Request) => {
  const user = await getUser();
  if (!user || !user.email) {
    return apiError("Please sign in to manage your subscription.", 401, "UNAUTHORIZED");
  }

  const body = await req.json().catch(() => ({}));
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("Invalid plan tier or billing cycle.", 400, "VALIDATION_ERROR");
  }

  const { plan_tier, billing_cycle } = parsed.data;
  const tier = plan_tier as UserPlanTier;

  if (tier === "FREE" || !isStripeConfigured()) {
    return apiOk({
      mode: "instant_switch" as const,
      plan_tier: tier,
      plan: PLAN_TIERS[tier],
    });
  }

  const priceId = getStripePriceId(tier, billing_cycle);
  if (!priceId) {
    return apiOk({
      mode: "instant_switch" as const,
      plan_tier: tier,
      plan: PLAN_TIERS[tier],
    });
  }

  const siteUrl = getSiteUrl();
  const session = await createStripeCheckoutSession({
    userId: user.id,
    email: user.email,
    tier,
    priceId,
    successUrl: `${siteUrl}/app/settings?checkout=success&tier=${tier}`,
    cancelUrl: `${siteUrl}/pricing?checkout=cancelled`,
  });

  return apiOk({
    mode: "stripe_checkout" as const,
    sessionId: session.id,
    url: session.url,
  });
});
