import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Creates an authenticated Supabase client for Server Components,
 * Server Actions, and Route Handlers with automatic cookie sync.
 */
export function createClient() {
  const cookieStore = cookies();
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mock.supabase.co";
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "mock-anon-key-00000000000000000000";

  return createServerClient(url, anonKey, {
    cookies: {
      get(name: string) {
        try {
          return cookieStore.get(name)?.value;
        } catch {
          return undefined;
        }
      },
      set(name: string, value: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value, ...options });
        } catch {
          // The `set` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing user sessions.
        }
      },
      remove(name: string, options: CookieOptions) {
        try {
          cookieStore.set({ name, value: "", ...options });
        } catch {
          // The `remove` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing user sessions.
        }
      },
    },
  });
}

import { getNeonUserBySessionToken, getNeonProfile } from "./neon-auth";

const NEON_SESSION_COOKIE = "aniverse_neon_session";

/**
 * Retrieves the currently authenticated user safely on the server.
 * First checks Neon Auth session token; falls back to Supabase auth.
 */
export async function getUser() {
  try {
    const cookieStore = cookies();
    const neonToken = cookieStore.get(NEON_SESSION_COOKIE)?.value;
    if (neonToken) {
      const neonData = await getNeonUserBySessionToken(neonToken);
      if (neonData) {
        return {
          id: neonData.user.id,
          email: neonData.user.email,
          aud: "authenticated",
          role: "authenticated",
          app_metadata: { provider: "neon" },
          user_metadata: {
            username: neonData.profile.username,
            display_name: neonData.profile.display_name,
            avatar_url: neonData.profile.avatar_url,
          },
          created_at: neonData.user.created_at,
        } as any;
      }
    }

    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supaUrl || supaUrl.includes("mock.supabase.co")) {
      return null;
    }

    const supabase = createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
  } catch {
    return null;
  }
}

/**
 * Retrieves the current user's profile details from Neon Auth or the profiles table.
 */
export async function getProfile(userId?: string) {
  try {
    const cookieStore = cookies();
    const neonToken = cookieStore.get(NEON_SESSION_COOKIE)?.value;
    if (neonToken) {
      const neonData = await getNeonUserBySessionToken(neonToken);
      if (neonData && (!userId || userId === neonData.user.id)) {
        return neonData.profile as any;
      }
    }

    if (userId) {
      const neonProf = await getNeonProfile(userId);
      if (neonProf) return neonProf as any;
    }

    const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supaUrl || supaUrl.includes("mock.supabase.co")) {
      return null;
    }

    const supabase = createClient();
    const targetId = userId ?? (await getUser())?.id;
    if (!targetId) return null;

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", targetId)
      .single();

    if (error || !profile) return null;
    return profile;
  } catch {
    return null;
  }
}

export const getSupabaseServerClient = createClient;
