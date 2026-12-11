import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { getGuildDetails } from "@/core/clients/guilds";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(
  async (req: Request, { params }: { params: { id: string } }) => {
    const guildId = params.id;
    if (!guildId) {
      return apiError("Missing guild ID", 400);
    }

    const guild = await getGuildDetails(guildId);
    if (!guild) {
      return apiError("Guild not found", 404, "NOT_FOUND");
    }

    return apiOk({ guild });
  }
);
