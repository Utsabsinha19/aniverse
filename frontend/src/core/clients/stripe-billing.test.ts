import crypto from "crypto";
import { describe, it, expect } from "vitest";
import { verifyStripeWebhookSignature, getStripePriceId } from "./stripe-billing";

describe("stripe-billing", () => {
  it("verifies a valid HMAC-SHA256 stripe-signature header", () => {
    const secret = "whsec_test_secret_123";
    const payload = JSON.stringify({ id: "evt_1", type: "checkout.session.completed" });
    const timestamp = Math.floor(Date.now() / 1000);
    const sig = crypto
      .createHmac("sha256", secret)
      .update(`${timestamp}.${payload}`, "utf8")
      .digest("hex");

    const header = `t=${timestamp},v1=${sig}`;
    expect(verifyStripeWebhookSignature(payload, header, secret)).toBe(true);
  });

  it("rejects an invalid signature or expired timestamp", () => {
    const secret = "whsec_test_secret_123";
    const payload = JSON.stringify({ id: "evt_1" });
    const oldTimestamp = Math.floor(Date.now() / 1000) - 600;
    const sig = crypto
      .createHmac("sha256", secret)
      .update(`${oldTimestamp}.${payload}`, "utf8")
      .digest("hex");

    expect(verifyStripeWebhookSignature(payload, `t=${oldTimestamp},v1=${sig}`, secret)).toBe(false);
    expect(verifyStripeWebhookSignature(payload, `t=${Math.floor(Date.now() / 1000)},v1=deadbeef`, secret)).toBe(false);
    expect(verifyStripeWebhookSignature(payload, null, secret)).toBe(false);
  });

  it("returns null for FREE tier price lookup", () => {
    expect(getStripePriceId("FREE", "annual")).toBeNull();
  });
});
