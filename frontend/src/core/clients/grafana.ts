export interface GrafanaLogEntry {
  level: "info" | "warn" | "error";
  source: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export function isGrafanaConfigured(): boolean {
  return Boolean(process.env.GRAFANA_LOKI_URL && process.env.GRAFANA_LOKI_API_KEY);
}

/**
 * Ships structured JSON logs to Grafana Cloud Loki when GRAFANA_LOKI_URL is configured.
 * Silently no-ops if Grafana is not configured so local/Vercel builds never fail.
 */
export async function pushGrafanaLog(entry: GrafanaLogEntry): Promise<boolean> {
  const url = process.env.GRAFANA_LOKI_URL;
  const apiKey = process.env.GRAFANA_LOKI_API_KEY;
  const user = process.env.GRAFANA_LOKI_USER || "";

  if (!url || !apiKey) return false;

  const timestampNs = `${Date.now()}000000`;
  const payload = {
    streams: [
      {
        stream: {
          app: "aniverse",
          env: process.env.NODE_ENV || "production",
          level: entry.level,
          source: entry.source,
        },
        values: [
          [
            timestampNs,
            JSON.stringify({
              message: entry.message,
              ...entry.metadata,
            }),
          ],
        ],
      },
    ],
  };

  try {
    const authHeader = user
      ? `Basic ${Buffer.from(`${user}:${apiKey}`).toString("base64")}`
      : `Bearer ${apiKey}`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function formatPrometheusMetrics(params: {
  dbOk: boolean;
  jikanOk: boolean;
  jikanFailures: number;
  uptimeSeconds: number;
  memoryRssBytes: number;
}): string {
  const lines = [
    "# HELP aniverse_db_up Supabase PostgreSQL connectivity (1 = up, 0 = down)",
    "# TYPE aniverse_db_up gauge",
    `aniverse_db_up ${params.dbOk ? 1 : 0}`,
    "# HELP aniverse_jikan_up Jikan upstream API status (1 = up, 0 = down)",
    "# TYPE aniverse_jikan_up gauge",
    `aniverse_jikan_up ${params.jikanOk ? 1 : 0}`,
    "# HELP aniverse_jikan_failures Consecutive Jikan upstream failures",
    "# TYPE aniverse_jikan_failures gauge",
    `aniverse_jikan_failures ${params.jikanFailures}`,
    "# HELP aniverse_process_uptime_seconds Node.js process uptime in seconds",
    "# TYPE aniverse_process_uptime_seconds gauge",
    `aniverse_process_uptime_seconds ${params.uptimeSeconds}`,
    "# HELP aniverse_process_memory_rss_bytes Resident set size in bytes",
    "# TYPE aniverse_process_memory_rss_bytes gauge",
    `aniverse_process_memory_rss_bytes ${params.memoryRssBytes}`,
  ];
  return lines.join("\n") + "\n";
}
