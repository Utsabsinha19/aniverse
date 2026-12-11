import { z } from "zod";
import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { verifyGoogleIdToken, isGoogleOAuthConfigured } from "@/core/clients/google-oauth";

export const dynamic = "force-dynamic";

const verifySchema = z.object({
  idToken: z.string().min(20, "Invalid Google ID token"),
});

export const GET = withApiHandler(async () => {
  return apiOk({
    provider: "google",
    oauthConfigured: isGoogleOAuthConfigured(),
    siteVerificationConfigured: Boolean(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION),
  });
});

export const POST = withApiHandler(async (req: Request) => {
  const body = await req.json().catch(() => ({}));
  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return apiError("Missing or invalid idToken", 400, "VALIDATION_ERROR");
  }

  const profile = await verifyGoogleIdToken(parsed.data.idToken);
  if (!profile) {
    return apiError("Google ID token verification failed", 401, "UNAUTHORIZED");
  }

  return apiOk({
    verified: true,
    profile,
  });
});
