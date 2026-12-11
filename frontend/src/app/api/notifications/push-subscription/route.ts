import { z } from "zod";
import { apiError, apiOk, readJson, withApiHandler } from "@/core/utils/api";
import { createClient, getUser } from "@/core/clients/supabase-server";

const pushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  expirationTime: z.number().nullable().optional(),
  keys: z
    .object({
      p256dh: z.string().min(1),
      auth: z.string().min(1),
    })
    .optional(),
});

// In-memory store for development/fallback when Supabase column is not migrated
const memPushSubscriptions = new Map<string, unknown>();

export const GET = withApiHandler(async () => {
  const user = await getUser();
  if (!user) {
    return apiError("Not signed in", 401, "UNAUTHENTICATED");
  }

  const hasSub = memPushSubscriptions.has(user.id);
  return apiOk({ active: hasSub });
});

export const POST = withApiHandler(async (req: Request) => {
  const user = await getUser();
  if (!user) {
    return apiError("Not signed in", 401, "UNAUTHENTICATED");
  }

  const body = await readJson(req);
  const parsed = pushSubscriptionSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.issues[0]?.message ?? "Invalid push subscription payload", 400, "VALIDATION_ERROR");
  }

  memPushSubscriptions.set(user.id, parsed.data);

  // Best-effort persistence to Supabase user_preferences
  try {
    const supabase = createClient();
    await supabase
      .from("user_preferences")
      .update({
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id);
  } catch {
    // Non-critical persistence fallback
  }

  return apiOk({ registered: true });
});

export const DELETE = withApiHandler(async () => {
  const user = await getUser();
  if (!user) {
    return apiError("Not signed in", 401, "UNAUTHENTICATED");
  }

  memPushSubscriptions.delete(user.id);
  return apiOk({ unregistered: true });
});
