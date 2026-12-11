import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { addToGuildWatchlist, voteGuildWatchlist } from "@/core/clients/guilds";
import { createClient } from "@/core/clients/supabase-server";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(
  async (req: Request, { params }: { params: { id: string } }) => {
    const guildId = params.id;
    if (!guildId) return apiError("Missing guild ID", 400);

    const supabase = createClient();
    const { data, error } = await supabase
      .from("guild_watchlist")
      .select("*")
      .eq("guild_id", guildId)
      .order("vote_count", { ascending: false });

    if (error) return apiError(error.message, 500);
    return apiOk({ watchlist: data ?? [] });
  }
);

export const POST = withApiHandler(
  async (req: Request, { params }: { params: { id: string } }) => {
    const guildId = params.id;
    if (!guildId) return apiError("Missing guild ID", 400);

    const body = await req.json().catch(() => ({}));
    const malId = Number(body.mal_id);
    if (!malId || isNaN(malId)) {
      return apiError("Valid mal_id is required", 400, "INVALID_INPUT");
    }

    try {
      await addToGuildWatchlist(guildId, malId);
      return apiOk({ success: true }, 201);
    } catch (err: any) {
      return apiError(err.message || "Failed to add anime to guild watchlist", 400);
    }
  }
);

export const PATCH = withApiHandler(
  async (req: Request, { params }: { params: { id: string } }) => {
    const guildId = params.id;
    if (!guildId) return apiError("Missing guild ID", 400);

    const body = await req.json().catch(() => ({}));
    const malId = Number(body.mal_id);
    if (!malId || isNaN(malId)) {
      return apiError("Valid mal_id is required", 400, "INVALID_INPUT");
    }

    try {
      await voteGuildWatchlist(guildId, malId);
      return apiOk({ success: true, message: "Vote recorded" });
    } catch (err: any) {
      return apiError(err.message || "Failed to vote", 400);
    }
  }
);
