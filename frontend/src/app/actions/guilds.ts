'use server';

import {
  joinGuild,
  leaveGuild,
  createGuild,
  addToGuildWatchlist,
  voteGuildWatchlist
} from "@/core/clients/guilds";
import { revalidatePath } from "next/cache";

export async function handleJoinGuild(guildId: string) {
  try {
    await joinGuild(guildId);
    revalidatePath("/guilds");
    revalidatePath(`/guilds/${guildId}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function handleLeaveGuild(guildId: string) {
  try {
    await leaveGuild(guildId);
    revalidatePath("/guilds");
    revalidatePath(`/guilds/${guildId}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function handleCreateGuild(formData: FormData) {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const banner_url = formData.get("banner_url") as string;
  const is_private = formData.get("is_private") === "true";

  try {
    await createGuild({ name, description, banner_url, is_private });
    revalidatePath("/guilds");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function handleAddAnimeToWatchlist(guildId: string, malId: number) {
  try {
    await addToGuildWatchlist(guildId, malId);
    revalidatePath(`/guilds/${guildId}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function handleVoteWatchlist(guildId: string, malId: number) {
  try {
    await voteGuildWatchlist(guildId, malId);
    revalidatePath(`/guilds/${guildId}`);
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
