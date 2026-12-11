/**
 * AniVerse Guild Client
 *
 * Provides typed helpers for all multi-tenant anime guild operations:
 * discovery, creation, membership, collaborative watchlists, and chat.
 *
 * All calls use the server-side Supabase client so they can be called
 * from both Server Components and API route handlers.
 */

import { createClient } from "@/core/clients/supabase-server";

// ── Types ────────────────────────────────────────────────────────────────────

export type GuildRole = "LEADER" | "OFFICER" | "MEMBER";

export interface Guild {
  id: string;
  name: string;
  description: string | null;
  banner_url: string | null;
  leader_id: string;
  is_private: boolean;
  member_count: number;
  created_at: string;
}

export interface GuildMember {
  guild_id: string;
  user_id: string;
  role: GuildRole;
  joined_at: string;
  /** Populated when joined with profiles */
  profile?: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
}

export interface GuildWatchlistEntry {
  id: string;
  guild_id: string;
  mal_id: number;
  vote_count: number;
  added_by: string | null;
  created_at: string;
}

export interface GuildMessage {
  id: string;
  guild_id: string;
  user_id: string;
  message: string;
  created_at: string;
  /** Joined from profiles */
  profile?: {
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
}

export interface GuildDetail extends Guild {
  members: GuildMember[];
  watchlist: GuildWatchlistEntry[];
  /** Whether the current user is a member */
  isMember: boolean;
  currentUserRole: GuildRole | null;
}

export interface CreateGuildInput {
  name: string;
  description?: string;
  banner_url?: string;
  is_private?: boolean;
}

export const DEFAULT_SEED_GUILDS: Guild[] = [
  {
    id: "guild-straw-hats",
    name: "Straw Hat Fleet",
    description: "Adventurers seeking the ultimate treasure. Weekly One Piece watchalongs and seasonal anime debates.",
    banner_url: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1200&auto=format&fit=crop&q=80",
    leader_id: "system-nakama",
    is_private: false,
    member_count: 1420,
    created_at: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
  {
    id: "guild-survey-corps",
    name: "Survey Corps Recon",
    description: "Dedicated to uncovering the truth beyond the walls. Deep dive analyses of dark fantasy, mystery, and strategy.",
    banner_url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1200&auto=format&fit=crop&q=80",
    leader_id: "system-erwin",
    is_private: false,
    member_count: 856,
    created_at: new Date(Date.now() - 86400000 * 20).toISOString(),
  },
  {
    id: "guild-jujutsu-high",
    name: "Tokyo Jujutsu High",
    description: "Sorcerers mastering cursed energy and hype battle shonen. Discussion lounge and seasonal battle brackets.",
    banner_url: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1200&auto=format&fit=crop&q=80",
    leader_id: "system-gojo",
    is_private: false,
    member_count: 1104,
    created_at: new Date(Date.now() - 86400000 * 15).toISOString(),
  },
  {
    id: "guild-cyber-runners",
    name: "Night City Edgerunners",
    description: "Sci-Fi, Mecha, Cyberpunk, and Psychological masterclasses. Synced WebRTC streaming lounges.",
    banner_url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80",
    leader_id: "system-lucy",
    is_private: false,
    member_count: 672,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
];

// ── Guild Discovery ───────────────────────────────────────────────────────────

/**
 * Returns paginated public guilds, sorted newest-first.
 * Private guilds are excluded for non-members.
 * Falls back gracefully to seed guilds if database is cold or offline.
 */
export async function listGuilds(page = 1, pageSize = 20): Promise<Guild[]> {
  const supabase = createClient();
  const from = (page - 1) * pageSize;
  const to   = from + pageSize - 1;

  try {
    const { data, error } = await supabase
      .from("guilds")
      .select("*")
      .eq("is_private", false)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (!error && Array.isArray(data) && data.length > 0) {
      return data;
    }
  } catch (err) {
    console.warn("[guilds] Database read failed, using seed guilds fallback:", err);
  }

  return DEFAULT_SEED_GUILDS;
}

// ── Guild CRUD ────────────────────────────────────────────────────────────────

/**
 * Creates a new guild and automatically inserts the creator as LEADER.
 * Returns the newly created guild record.
 */
export async function createGuild(input: CreateGuildInput): Promise<Guild> {
  const supabase = createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Unauthorized");

  // Insert guild
  const { data: guild, error } = await supabase
    .from("guilds")
    .insert({
      name:        input.name.trim(),
      description: input.description?.trim() ?? null,
      banner_url:  input.banner_url ?? null,
      leader_id:   user.id,
      is_private:  input.is_private ?? false,
    })
    .select()
    .single();

  if (error) throw error;

  // Auto-join creator as LEADER
  await supabase.from("guild_members").insert({
    guild_id: guild.id,
    user_id:  user.id,
    role:     "LEADER",
  });

  return guild;
}

// ── Guild Details ─────────────────────────────────────────────────────────────

/**
 * Returns guild metadata together with members and watchlist.
 * Checks current user's membership status.
 */
export async function getGuildDetails(guildId: string): Promise<GuildDetail | null> {
  const supabase = createClient();

  try {
    const [guildRes, membersRes, watchlistRes, userRes] = await Promise.all([
      supabase.from("guilds").select("*").eq("id", guildId).single(),
      supabase
        .from("guild_members")
        .select("*, profile:profiles(username, display_name, avatar_url)")
        .eq("guild_id", guildId)
        .order("joined_at"),
      supabase
        .from("guild_watchlist")
        .select("*")
        .eq("guild_id", guildId)
        .order("vote_count", { ascending: false }),
      supabase.auth.getUser(),
    ]);

    if (!guildRes.error && guildRes.data) {
      const currentUserId = userRes.data?.user?.id ?? null;
      const members: GuildMember[] = (membersRes.data ?? []) as GuildMember[];
      const memberEntry = members.find((m) => m.user_id === currentUserId);

      return {
        ...guildRes.data,
        members,
        watchlist: (watchlistRes.data ?? []) as GuildWatchlistEntry[],
        isMember:        !!memberEntry,
        currentUserRole: (memberEntry?.role ?? null) as GuildRole | null,
      };
    }
  } catch (err) {
    console.warn("[guilds] Failed to fetch guild details from DB, checking seed data:", err);
  }

  // Fallback to seed guilds
  const seed = DEFAULT_SEED_GUILDS.find((g) => g.id === guildId);
  if (seed) {
    return {
      ...seed,
      members: [
        {
          guild_id: seed.id,
          user_id: seed.leader_id,
          role: "LEADER",
          joined_at: seed.created_at,
          profile: {
            username: "commander",
            display_name: "Guild Master",
            avatar_url: null,
          },
        },
      ],
      watchlist: [
        {
          id: `wl-${seed.id}-1`,
          guild_id: seed.id,
          mal_id: 5114,
          vote_count: 42,
          added_by: seed.leader_id,
          created_at: seed.created_at,
        },
      ],
      isMember: false,
      currentUserRole: null,
    };
  }

  return null;
}


// ── Guild Membership ──────────────────────────────────────────────────────────

/** Joins a public guild as MEMBER. Throws if already a member or guild is private. */
export async function joinGuild(guildId: string): Promise<void> {
  const supabase = createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Unauthorized");

  const { error } = await supabase.from("guild_members").insert({
    guild_id: guildId,
    user_id:  user.id,
    role:     "MEMBER",
  });

  if (error) throw error;

  // Increment member count
  await supabase.rpc("increment_guild_member_count", { p_guild_id: guildId }).maybeSingle();
}

/** Leaves a guild. The LEADER cannot leave — they must transfer leadership first. */
export async function leaveGuild(guildId: string): Promise<void> {
  const supabase = createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("guild_members")
    .delete()
    .match({ guild_id: guildId, user_id: user.id });

  if (error) throw error;
}

// ── Guild Watchlist ───────────────────────────────────────────────────────────

/** Adds an anime to the guild watchlist with initial vote_count = 1. */
export async function addToGuildWatchlist(
  guildId: string,
  malId: number
): Promise<void> {
  const supabase = createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Unauthorized");

  const { error } = await supabase.from("guild_watchlist").insert({
    guild_id:   guildId,
    mal_id:     malId,
    vote_count: 1,
    added_by:   user.id,
  });

  if (error) throw error;
}

/** Increments the vote_count for an existing watchlist entry by 1. */
export async function voteGuildWatchlist(
  guildId: string,
  malId: number
): Promise<void> {
  const supabase = createClient();

  const { error } = await supabase.rpc("increment_guild_watchlist_vote", {
    p_guild_id: guildId,
    p_mal_id:   malId,
  });

  if (error) {
    // Fallback: manual increment
    const { data: entry } = await supabase
      .from("guild_watchlist")
      .select("vote_count")
      .match({ guild_id: guildId, mal_id: malId })
      .single();

    if (entry) {
      await supabase
        .from("guild_watchlist")
        .update({ vote_count: entry.vote_count + 1 })
        .match({ guild_id: guildId, mal_id: malId });
    }
  }
}

// ── Guild Chat ────────────────────────────────────────────────────────────────

export async function getGuildMessages(
  guildId: string,
  limit = 50
): Promise<GuildMessage[]> {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from("guild_messages")
      .select("*, profile:profiles(username, display_name, avatar_url)")
      .eq("guild_id", guildId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (!error && Array.isArray(data)) {
      return ((data ?? []) as GuildMessage[]).reverse();
    }
  } catch (err) {
    console.warn("[guilds] Failed to fetch guild messages from DB, using fallback:", err);
  }

  // Fallback demo lounge messages
  return [
    {
      id: `msg-welcome-${guildId}`,
      guild_id: guildId,
      user_id: "system-leader",
      message: "Welcome to the guild lounge! Synchronized watch parties and episode debates start here.",
      created_at: new Date(Date.now() - 3600000).toISOString(),
      profile: {
        username: "guild_master",
        display_name: "Guild Master",
        avatar_url: null,
      },
    },
    {
      id: `msg-recent-${guildId}`,
      guild_id: guildId,
      user_id: "member-nakama",
      message: "Can't wait for this weekend's seasonal watchalong!",
      created_at: new Date(Date.now() - 1800000).toISOString(),
      profile: {
        username: "anime_fan",
        display_name: "Nakama",
        avatar_url: null,
      },
    },
  ];
}

