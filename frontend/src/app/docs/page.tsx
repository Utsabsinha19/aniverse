import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Developer API Docs — AniVerse",
  description:
    "REST, GraphQL, Semantic Search, and Webhook API documentation for integrating with the AniVerse SaaS platform.",
};

const ENDPOINTS = [
  {
    method: "GET",
    path: "/api/health",
    auth: "Public",
    desc: "Returns live operational status for Supabase DB, Jikan circuit breaker, memory RSS, and response latency.",
    sample: `curl -s https://your-domain.vercel.app/api/health`,
  },
  {
    method: "GET",
    path: "/api/anime/semantic-search?q=cyberpunk+mecha&mode=hybrid&limit=10",
    auth: "Rate Limited (30/min)",
    desc: "Hybrid vector + keyword search across indexed anime metadata with relevance scoring.",
    sample: `curl -s "https://your-domain.vercel.app/api/anime/semantic-search?q=cyberpunk&mode=hybrid"`,
  },
  {
    method: "GET",
    path: "/api/user/plan",
    auth: "Session Cookie",
    desc: "Retrieves the authenticated user's active SaaS tier, billing status, and available plan entitlements.",
    sample: `curl -s -b cookies.txt https://your-domain.vercel.app/api/user/plan`,
  },
  {
    method: "POST",
    path: "/api/user/plan",
    auth: "Session Cookie",
    desc: "Switches the user's active plan tier (FREE, OTAKU_PRO, KAIJU_ELITE, STUDIO_CREATOR).",
    sample: `curl -X POST -H "Content-Type: application/json" -d '{"plan_tier":"OTAKU_PRO"}' https://your-domain.vercel.app/api/user/plan`,
  },
  {
    method: "POST",
    path: "/api/v2/gateway",
    auth: "Studio Creator",
    desc: "Provisions post-quantum lattice API keys (ML-KEM-768 / DILITHIUM-3) with configurable RPS quotas.",
    sample: `curl -X POST -H "Content-Type: application/json" -d '{"userId":"usr_123","keyAlias":"prod-edge"}' https://your-domain.vercel.app/api/v2/gateway`,
  },
  {
    method: "POST",
    path: "/api/v2/graphql",
    auth: "API Key / Session",
    desc: "Unified GraphQL endpoint for querying anime, guilds, and telemetry in a single round-trip.",
    sample: `curl -X POST -H "Content-Type: application/json" -d '{"query":"{ health { status } }"}' https://your-domain.vercel.app/api/v2/graphql`,
  },
];

export default function DocsPage() {
  return (
    <main className="container-page py-12 space-y-12">
      {/* Hero */}
      <div className="rounded-3xl border border-line bg-gradient-to-r from-panel2 via-panel to-void p-8 sm:p-10">
        <p className="eyebrow mb-2 text-cyan">Developer Platform</p>
        <h1 className="font-display text-4xl sm:text-5xl text-ink">
          AniVerse <span className="text-pink">API &amp; Webhooks</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim leading-relaxed">
          Build anime discovery experiences, sync watchlists, and subscribe to real-time episode release webhooks using our REST and GraphQL v2 endpoints.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/pricing" className="btn-primary text-xs px-5 py-2.5">
            View API Rate Limits
          </Link>
          <Link href="/status" className="btn-ghost text-xs px-5 py-2.5">
            Check Endpoint Status
          </Link>
        </div>
      </div>

      {/* Rate Limit Tiers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { tier: "Free Scout", rps: "30 req / min", burst: "Standard" },
          { tier: "Otaku Pro", rps: "120 req / min", burst: "Priority Cache" },
          { tier: "Kaiju Elite", rps: "600 req / min", burst: "Edge Webhooks" },
          { tier: "Studio Creator", rps: "10,000 req / min", burst: "Dedicated SLA" },
        ].map((item) => (
          <div key={item.tier} className="rounded-2xl border border-line bg-panel p-5">
            <p className="font-mono text-xs text-ink-faint uppercase">{item.tier}</p>
            <p className="mt-1 font-display text-2xl text-ink">{item.rps}</p>
            <p className="mt-1 text-xs text-cyan">{item.burst}</p>
          </div>
        ))}
      </div>

      {/* Endpoint Reference */}
      <div className="space-y-4">
        <h2 className="font-display text-3xl text-ink">Endpoint Reference</h2>
        <div className="space-y-4">
          {ENDPOINTS.map((ep) => (
            <div key={ep.path} className="rounded-2xl border border-line bg-panel p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold ${
                      ep.method === "GET"
                        ? "bg-cyan/15 text-cyan border border-cyan/30"
                        : "bg-pink/15 text-pink border border-pink/30"
                    }`}
                  >
                    {ep.method}
                  </span>
                  <code className="font-mono text-xs sm:text-sm text-ink break-all">{ep.path}</code>
                </div>
                <span className="rounded-full border border-line bg-panel2 px-3 py-0.5 font-mono text-[11px] text-ink-dim">
                  {ep.auth}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-ink-dim">{ep.desc}</p>
              <pre className="overflow-x-auto rounded-xl border border-line/70 bg-void p-3 font-mono text-xs text-ink-dim">
                <code>{ep.sample}</code>
              </pre>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
