import crypto from "crypto";
import type { UserPlanTier } from "@/core/clients/neon-auth";

const STRIPE_API_BASE = "https://api.stripe.com/v1";

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getStripePriceId(tier: UserPlanTier, billingCycle: "monthly" | "annual"): string | null {
  if (tier === "FREE") return null;

  const envMap: Record<Exclude<UserPlanTier, "FREE">, { monthly?: string; annual?: string }> = {
    OTAKU_PRO: {
      monthly: process.env.STRIPE_PRICE_OTAKU_PRO_MONTHLY || process.env.STRIPE_PRICE_OTAKU_PRO,
      annual: process.env.STRIPE_PRICE_OTAKU_PRO_ANNUAL || process.env.STRIPE_PRICE_OTAKU_PRO,
    },
    KAIJU_ELITE: {
      monthly: process.env.STRIPE_PRICE_KAIJU_ELITE_MONTHLY || process.env.STRIPE_PRICE_KAIJU_ELITE,
      annual: process.env.STRIPE_PRICE_KAIJU_ELITE_ANNUAL || process.env.STRIPE_PRICE_KAIJU_ELITE,
    },
    STUDIO_CREATOR: {
      monthly: process.env.STRIPE_PRICE_STUDIO_CREATOR_MONTHLY || process.env.STRIPE_PRICE_STUDIO_CREATOR,
      annual: process.env.STRIPE_PRICE_STUDIO_CREATOR_ANNUAL || process.env.STRIPE_PRICE_STUDIO_CREATOR,
    },
  };

  return envMap[tier]?.[billingCycle] || null;
}

export async function createStripeCheckoutSession(params: {
  userId: string;
  email: string;
  tier: UserPlanTier;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ id: string; url: string }> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }

  const form = new URLSearchParams();
  form.set("mode", "subscription");
  form.set("customer_email", params.email);
  form.set("client_reference_id", params.userId);
  form.set("line_items[0][price]", params.priceId);
  form.set("line_items[0][quantity]", "1");
  form.set("success_url", params.successUrl);
  form.set("cancel_url", params.cancelUrl);
  form.set("metadata[userId]", params.userId);
  form.set("metadata[planTier]", params.tier);
  form.set("subscription_data[metadata][userId]", params.userId);
  form.set("subscription_data[metadata][planTier]", params.tier);

  const res = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  const json = await res.json();
  if (!res.ok || !json.url) {
    throw new Error(json?.error?.message || "Failed to create Stripe Checkout session");
  }

  return { id: json.id, url: json.url };
}

export async function createStripePortalSession(params: {
  customerId: string;
  returnUrl: string;
}): Promise<{ url: string }> {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }

  const form = new URLSearchParams();
  form.set("customer", params.customerId);
  form.set("return_url", params.returnUrl);

  const res = await fetch(`${STRIPE_API_BASE}/billing_portal/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  const json = await res.json();
  if (!res.ok || !json.url) {
    throw new Error(json?.error?.message || "Failed to create Stripe Billing Portal session");
  }

  return { url: json.url };
}

/**
 * Verifies a Stripe webhook `stripe-signature` header using HMAC-SHA256
 * with constant-time comparison and 5-minute replay tolerance.
 */
export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string,
  toleranceSeconds = 300
): boolean {
  if (!signatureHeader || !webhookSecret) return false;

  const parts = signatureHeader.split(",").reduce<Record<string, string>>((acc, item) => {
    const [k, v] = item.split("=");
    if (k && v) acc[k.trim()] = v.trim();
    return acc;
  }, {});

  const timestamp = Number(parts.t);
  const v1 = parts.v1;
  if (!timestamp || !v1 || Number.isNaN(timestamp)) return false;

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) {
    return false;
  }

  const signedPayload = `${timestamp}.${rawBody}`;
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(signedPayload, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  const receivedBuf = Buffer.from(v1, "hex");
  if (expectedBuf.length !== receivedBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
