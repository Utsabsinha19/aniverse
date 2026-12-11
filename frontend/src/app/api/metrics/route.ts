import { NextResponse } from "next/server";
import { createClient } from "@/core/clients/supabase-server";
import { getJikanHealth } from "@/core/clients/jikan";
import { formatPrometheusMetrics } from "@/core/clients/grafana";

export const dynamic = "force-dynamic";

/**
 * Prometheus / Grafana Cloud scrape endpoint.
 * Protected by GRAFANA_METRICS_TOKEN (or CRON_SECRET) when set.
 */
export async function GET(req: Request) {
  const token = process.env.GRAFANA_METRICS_TOKEN || process.env.CRON_SECRET;
  if (token) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${token}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const supabase = createClient();
  const [dbResult, jikanResult] = await Promise.allSettled([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    getJikanHealth(),
  ]);

  const dbOk = dbResult.status === "fulfilled" && !dbResult.value.error;
  const jikan =
    jikanResult.status === "fulfilled"
      ? jikanResult.value
      : { status: "down" as const, failures: 0 };

  const body = formatPrometheusMetrics({
    dbOk,
    jikanOk: jikan.status !== "down",
    jikanFailures: jikan.failures || 0,
    uptimeSeconds: Math.round(process.uptime()),
    memoryRssBytes: process.memoryUsage().rss,
  });

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
