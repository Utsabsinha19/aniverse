import type { Metadata } from "next";
import MonitoringPanel from "@/components/admin/MonitoringPanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Monitoring — Admin",
  robots: { index: false, follow: false },
};

export default function AdminMonitoringPage() {
  return (
    <div>
      <p className="eyebrow mb-1.5">Dashboard</p>
      <h1 className="font-display text-4xl tracking-wide text-ink">Monitoring</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-dim">
        Live status of the database and the Jikan upstream API (including the circuit breaker
        state that also drives the fallback content on Trending/Genres). Refreshes every 10s.
        Unhandled server errors are logged as structured JSON and shipped to Grafana Loki when configured.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <a
          href="/api/metrics"
          target="_blank"
          rel="noreferrer"
          className="btn-ghost text-xs"
        >
          Prometheus /api/metrics →
        </a>
        {process.env.GRAFANA_DASHBOARD_URL && (
          <a
            href={process.env.GRAFANA_DASHBOARD_URL}
            target="_blank"
            rel="noreferrer"
            className="btn-primary text-xs"
          >
            Open Grafana Dashboard →
          </a>
        )}
      </div>

      <div className="mt-8">
        <MonitoringPanel />
      </div>
    </div>
  );
}
