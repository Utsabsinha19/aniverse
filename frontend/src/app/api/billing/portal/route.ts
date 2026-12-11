import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { getUser } from "@/core/clients/supabase-server";
import { createStripePortalSession, isStripeConfigured } from "@/core/clients/stripe-billing";
import { getSiteUrl } from "@/core/utils/site-url";

export const dynamic = "force-dynamic";

export const POST = withApiHandler(async (req: Request) => {
  const user = await getUser();
  if (!user) {
    return apiError("Unauthorized", 401, "UNAUTHORIZED");
  }

  if (!isStripeConfigured()) {
    return apiOk({
      mode: "self_serve" as const,
      url: `${getSiteUrl()}/pricing`,
    });
  }

  const body = await req.json().catch(() => ({}));
  const customerId = typeof body.customerId === "string" ? body.customerId : "";
  if (!customerId) {
    return apiOk({
      mode: "self_serve" as const,
      url: `${getSiteUrl()}/pricing`,
    });
  }

  const session = await createStripePortalSession({
    customerId,
    returnUrl: `${getSiteUrl()}/app/settings`,
  });

  return apiOk({
    mode: "stripe_portal" as const,
    url: session.url,
  });
});
