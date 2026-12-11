"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "./supabase";

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  role: "USER" | "ADMIN";
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = useMemo(() => createClient(), []);

  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      if (!error && data) {
        setProfile(data as Profile);
      }
    } catch {
      // Ignored
    }
  }, [supabase]);

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        // 1. Check Neon Auth session first
        const neonRes = await fetch("/api/auth/neon/me")
          .then((r) => r.json())
          .catch(() => ({}));

        if (neonRes?.data?.authenticated && neonRes?.data?.user) {
          if (mounted) {
            setUser({
              id: neonRes.data.user.id,
              email: neonRes.data.user.email,
              aud: "authenticated",
              role: "authenticated",
              app_metadata: { provider: "neon" },
              user_metadata: {
                username: neonRes.data.profile?.username,
                display_name: neonRes.data.profile?.display_name,
              },
              created_at: neonRes.data.user.created_at,
            } as any);
            setProfile(neonRes.data.profile);
            setLoading(false);
            return;
          }
        }

        // 2. Fallback to Supabase auth session
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (mounted) {
          setUser(session?.user ?? null);
          if (session?.user) {
            await fetchProfile(session.user.id);
          }
        }
      } catch (err) {
        console.error("[auth] failed to get session:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        await fetchProfile(session.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, fetchProfile]);

  const signOut = async () => {
    try {
      await fetch("/api/auth/neon/logout", { method: "POST" });
    } catch {
      // ignore
    }
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    setUser(null);
    setProfile(null);
    window.location.href = "/";
  };

  const refreshProfile = async () => {
    try {
      const neonRes = await fetch("/api/auth/neon/me")
        .then((r) => r.json())
        .catch(() => ({}));
      if (neonRes?.data?.authenticated && neonRes?.data?.profile) {
        setProfile(neonRes.data.profile);
        return;
      }
    } catch {
      // ignore
    }

    if (user?.id) {
      await fetchProfile(user.id);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
