"use server";

import { revalidateTag, revalidatePath } from "next/cache";
import { createClient } from "@/core/clients/supabase-server";

/**
 * Blueprint 2: Next.js 14 Guild Message Server Action
 * Verifies guild membership before inserting message, then revalidates tags and paths.
 */
export async function sendGuildMessage(guildId: string, message: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const trimmed = message.trim();
  if (!trimmed) throw new Error("Message cannot be empty");

  // Verify guild membership
  const { data: member, error: memberError } = await supabase
    .from("guild_members")
    .select("role")
    .match({ guild_id: guildId, user_id: user.id })
    .single();

  if (memberError || !member) throw new Error("Forbidden: Not a guild member");

  const { error } = await supabase.from("guild_messages").insert({
    guild_id: guildId,
    user_id: user.id,
    message: trimmed,
  });

  if (error) throw error;

  try {
    revalidateTag(`guild-messages-${guildId}`);
    revalidatePath(`/guilds/${guildId}`);
  } catch (err) {
    console.warn("[actions/guild] Cache revalidation warning:", err);
  }

  return { success: true };
}

/**
 * Server Action to create a new guild.
 */
export async function createGuildAction(formData: {
  name: string;
  description?: string;
  banner_url?: string;
  is_private?: boolean;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const name = formData.name.trim();
  if (!name) throw new Error("Guild name is required");

  const { data: guild, error: guildError } = await supabase
    .from("guilds")
    .insert({
      name,
      description: formData.description?.trim() || null,
      banner_url: formData.banner_url || null,
      leader_id: user.id,
      is_private: formData.is_private || false,
      member_count: 1,
    })
    .select()
    .single();

  if (guildError) throw guildError;

  // Assign leader role in guild_members
  await supabase.from("guild_members").insert({
    guild_id: guild.id,
    user_id: user.id,
    role: "LEADER",
  });

  try {
    revalidateTag("guilds-list");
    revalidatePath("/guilds");
  } catch (err) {
    console.warn("[actions/guild] Cache revalidation warning:", err);
  }

  return { success: true, guild };
}

/**
 * Server Action to join a public guild.
 */
export async function joinGuildAction(guildId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  // Check if already a member
  const { data: existing } = await supabase
    .from("guild_members")
    .select("role")
    .match({ guild_id: guildId, user_id: user.id })
    .maybeSingle();

  if (existing) {
    return { success: true, alreadyMember: true };
  }

  const { error } = await supabase.from("guild_members").insert({
    guild_id: guildId,
    user_id: user.id,
    role: "MEMBER",
  });

  if (error) throw error;

  try {
    revalidateTag(`guild-details-${guildId}`);
    revalidatePath(`/guilds/${guildId}`);
    revalidatePath("/guilds");
  } catch (err) {
    console.warn("[actions/guild] Cache revalidation warning:", err);
  }

  return { success: true };
}

/**
 * Server Action to leave a guild.
 */
export async function leaveGuildAction(guildId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("guild_members")
    .delete()
    .match({ guild_id: guildId, user_id: user.id });

  if (error) throw error;

  try {
    revalidateTag(`guild-details-${guildId}`);
    revalidatePath(`/guilds/${guildId}`);
    revalidatePath("/guilds");
  } catch (err) {
    console.warn("[actions/guild] Cache revalidation warning:", err);
  }

  return { success: true };
}
