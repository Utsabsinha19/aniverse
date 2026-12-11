import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { joinGuild } from "@/core/clients/guilds";

export const dynamic = "force-dynamic";

export const POST = withApiHandler(
  async (req: Request, { params }: { params: { id: string } }) => {
    const guildId = params.id;
    if (!guildId) return apiError("Missing guild ID", 400);

    try {
      await joinGuild(guildId);
      return apiOk({ success: true, message: "Joined guild successfully" });
    } catch (err: any) {
      if (err.message === "Unauthorized") {
        return apiError("You must be logged in to join a guild", 401, "UNAUTHORIZED");
      }
      return apiError(err.message || "Failed to join guild", 400);
    }
  }
);
