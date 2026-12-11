import { describe, it, expect } from "vitest";
import { sendEmail } from "./resend";
import { verifyGoogleIdToken } from "./google-oauth";

describe("resend & google-oauth", () => {
  it("returns sent: false when RESEND_API_KEY is not configured", async () => {
    const res = await sendEmail({
      to: "user@example.com",
      subject: "Test",
      html: "<p>Hi</p>",
    });
    expect(res.sent).toBe(false);
  });

  it("rejects short or empty Google ID tokens", async () => {
    expect(await verifyGoogleIdToken("")).toBeNull();
    expect(await verifyGoogleIdToken("short")).toBeNull();
  });
});
