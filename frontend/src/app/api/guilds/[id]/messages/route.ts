import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { getGuildMessages } from "@/core/clients/guilds";
import { sendGuildMessage } from "@/app/actions/guild";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(
  async (req: Request, { params }: { params: { id: string } }) => {
    const guildId = params.id;
    if (!guildId) return apiError("Missing guild ID", 400);

    const { searchParams } = new URL(req.url);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "50", 10)));

    const messages = await getGuildMessages(guildId, limit);
    return apiOk({ messages });
  }
);

export const POST = withApiHandler(
  async (req: Request, { params }: { params: { id: string } }) => {
    const guildId = params.id;
    if (!guildId) return apiError("Missing guild ID", 400);

    const body = await req.json().catch(() => ({}));
    const message = body.message;
    if (!message || typeof message !== "string" || !message.trim()) {
      return apiError("Message is required", 400, "INVALID_INPUT");
    }

    try {
      await sendGuildMessage(guildId, message.trim());
      return apiOk({ success: true }, 201);
    } catch (err: any) {
      if (err.message?.includes("Unauthorized")) {
        return apiError("Unauthorized", 401, "UNAUTHORIZED");
      }
      if (err.message?.includes("Forbidden")) {
        return apiError("You must be a member of this guild to post messages", 403, "FORBIDDEN");
      }
      return apiError(err.message || "Failed to post message", 400);
    }
  }
);
