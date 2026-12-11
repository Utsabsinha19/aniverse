import { describe, it, expect } from "vitest";
import { formatPrometheusMetrics, pushGrafanaLog } from "./grafana";

describe("grafana client", () => {
  it("formats Prometheus exposition metrics", () => {
    const output = formatPrometheusMetrics({
      dbOk: true,
      jikanOk: false,
      jikanFailures: 3,
      uptimeSeconds: 120,
      memoryRssBytes: 102400,
    });

    expect(output).toContain("aniverse_db_up 1");
    expect(output).toContain("aniverse_jikan_up 0");
    expect(output).toContain("aniverse_jikan_failures 3");
    expect(output).toContain("aniverse_process_uptime_seconds 120");
    expect(output).toContain("aniverse_process_memory_rss_bytes 102400");
  });

  it("no-ops pushGrafanaLog when GRAFANA_LOKI_URL is unset", async () => {
    const ok = await pushGrafanaLog({
      level: "info",
      source: "test",
      message: "hello",
    });
    expect(ok).toBe(false);
  });
});
