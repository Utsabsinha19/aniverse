import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { getUser } from "@/core/clients/supabase-server";
import { sendWelcomeEmail, isResendConfigured } from "@/core/clients/resend";

export const dynamic = "force-dynamic";

export const POST = withApiHandler(async () => {
  const user = await getUser();
  if (!user || !user.email) {
    return apiError("Unauthorized", 401, "UNAUTHORIZED");
  }

  if (!isResendConfigured()) {
    return apiOk({
      sent: false,
      configured: false,
      message: "RESEND_API_KEY is not set yet. Add it to .env to enable live email delivery.",
    });
  }

  const displayName = user.user_metadata?.display_name || user.email.split("@")[0] || "Member";
  const result = await sendWelcomeEmail(user.email, displayName);

  return apiOk({
    sent: result.sent,
    configured: true,
    id: result.id || null,
    error: result.error || null,
  });
});
