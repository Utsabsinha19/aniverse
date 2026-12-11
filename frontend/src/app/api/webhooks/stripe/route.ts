import { NextResponse } from "next/server";
import { updateUserPlanTier, type UserPlanTier } from "@/core/clients/neon-auth";
import { verifyStripeWebhookSignature } from "@/core/clients/stripe-billing";

export const dynamic = "force-dynamic";

const VALID_TIERS: UserPlanTier[] = ["FREE", "OTAKU_PRO", "KAIJU_ELITE", "STUDIO_CREATOR"];

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const rawBody = await req.text();

  if (webhookSecret) {
    const signature = req.headers.get("stripe-signature");
    const isValid = verifyStripeWebhookSignature(rawBody, signature, webhookSecret);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 });
    }
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventType = event?.type as string | undefined;
  const obj = event?.data?.object;

  if (eventType === "checkout.session.completed" || eventType === "customer.subscription.updated") {
    const userId = obj?.metadata?.userId || obj?.client_reference_id;
    const planTier = obj?.metadata?.planTier as UserPlanTier | undefined;

    if (userId && planTier && VALID_TIERS.includes(planTier)) {
      await updateUserPlanTier(userId, planTier).catch(() => null);
    }
  } else if (eventType === "customer.subscription.deleted") {
    const userId = obj?.metadata?.userId;
    if (userId) {
      await updateUserPlanTier(userId, "FREE").catch(() => null);
    }
  }

  return NextResponse.json({ received: true, eventType: eventType || "unknown" });
}
