import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { listGuilds, createGuild } from "@/core/clients/guilds";
import { checkRateLimit } from "@/core/clients/rate-limit";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (req: Request) => {
  const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
  const rl = await checkRateLimit(`guilds_list:${ip}`, 60, 60);
  if (!rl.ok) {
    return apiError("Rate limit exceeded", 429, "RATE_LIMITED");
  }

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)));

  const guilds = await listGuilds(page, limit);
  return apiOk({ guilds, page, limit });
});

export const POST = withApiHandler(async (req: Request) => {
  const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
  const rl = await checkRateLimit(`guilds_create:${ip}`, 10, 60);
  if (!rl.ok) {
    return apiError("Too many guild creation requests", 429, "RATE_LIMITED");
  }

  const body = await req.json().catch(() => ({}));
  if (!body.name || typeof body.name !== "string" || !body.name.trim()) {
    return apiError("Guild name is required", 400, "INVALID_INPUT");
  }

  const guild = await createGuild({
    name: body.name.trim(),
    description: body.description?.trim(),
    banner_url: body.banner_url,
    is_private: Boolean(body.is_private),
  });

  return apiOk({ guild }, 201);
});
