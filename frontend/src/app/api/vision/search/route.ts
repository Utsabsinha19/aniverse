import { apiOk, apiError, withApiHandler } from "@/core/utils/api";
import { checkRateLimit } from "@/core/clients/rate-limit";
import { searchVisualScene } from "@/core/clients/vision";

export const dynamic = "force-dynamic";

export const GET = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon";
  const rate = await checkRateLimit(`vision:${clientIp}`, 30, 60 * 1000);
  if (!rate.ok) {
    return apiError("Too many visual searches. Please slow down.", 429, "RATE_LIMITED");
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query") || searchParams.get("scene") || "Titan";

  const results = await searchVisualScene(query);
  return apiOk({ count: results.length, results });
});

export const POST = withApiHandler(async (req: Request) => {
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "anon";
  const rate = await checkRateLimit(`vision:${clientIp}`, 30, 60 * 1000);
  if (!rate.ok) {
    return apiError("Too many visual searches. Please slow down.", 429, "RATE_LIMITED");
  }

  const body = await req.json().catch(() => ({}));
  const query = body.embedding || body.scene_id || body.image_url || "Titan";

  const results = await searchVisualScene(query);
  return apiOk({ count: results.length, results });
});
