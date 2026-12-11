"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PLAN_TIERS, type UserPlanTier } from "@/core/clients/neon-auth";
import type { UsageSummary } from "@/core/clients/usage-quota";
import type { QuantumWebhookKey } from "@/core/clients/quantum-gateway";

interface SettingsClientProps {
  userId: string;
  email: string;
  displayName: string;
  username: string;
  planTier: UserPlanTier;
  planStatus: string;
  libraryCount: number;
  usage: UsageSummary;
  initialKeys: QuantumWebhookKey[];
  checkoutStatus?: string;
}

export default function SettingsClient({
  userId,
  email,
  displayName,
  username,
  planTier,
  planStatus,
  libraryCount,
  usage,
  initialKeys,
  checkoutStatus,
}: SettingsClientProps) {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [episodePush, setEpisodePush] = useState(true);
  const [telemetryOptIn, setTelemetryOptIn] = useState(true);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  // API Key & Webhook State
  const [keys, setKeys] = useState<QuantumWebhookKey[]>(initialKeys);
  const [newAlias, setNewAlias] = useState("");
  const [creatingKey, setCreatingKey] = useState(false);
  const [keyMessage, setKeyMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [webhookResult, setWebhookResult] = useState<string | null>(null);
  const [testingWebhook, setTestingWebhook] = useState(false);

  const plan = PLAN_TIERS[planTier] || PLAN_TIERS.FREE;

  function handleSavePreferences(e: React.FormEvent) {
    e.preventDefault();
    setSavedNotice("Workspace preferences saved for this session.");
    setTimeout(() => setSavedNotice(null), 4000);
  }

  async function handleExportData() {
    setExporting(true);
    try {
      const res = await fetch("/api/watchlist");
      const data = res.ok ? await res.json() : { items: [] };
      const payload = {
        exportedAt: new Date().toISOString(),
        account: { email, displayName, username, planTier, planStatus },
        watchlist: data,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `aniverse-export-${username || "account"}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  async function handleCreateKey(e: React.FormEvent) {
    e.preventDefault();
    const alias = newAlias.trim();
    if (!alias) return;

    setCreatingKey(true);
    setKeyMessage(null);
    try {
      const res = await fetch("/api/v2/gateway", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          keyAlias: alias,
          algorithm: "ML-KEM-768",
          rateLimitRps: usage.limits.apiRequestsPerMinute,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.key) {
        setKeys((prev) => [data.key, ...prev]);
        setNewAlias("");
        setKeyMessage(`API key "${alias}" provisioned.`);
      } else {
        setKeyMessage(data?.error || "Could not provision key (check Supabase table).");
      }
    } catch {
      setKeyMessage("Network error while creating API key.");
    } finally {
      setCreatingKey(false);
    }
  }

  async function handleTestWebhook() {
    setTestingWebhook(true);
    setWebhookResult(null);
    try {
      const res = await fetch("/api/v2/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "episode.aired",
          userId,
          timestamp: new Date().toISOString(),
        }),
      });
      const data = await res.json();
      if (res.ok && data?.signature) {
        setWebhookResult(`Signed (${data.algorithm}): ${data.signature.slice(0, 32)}...`);
      } else {
        setWebhookResult(data?.error || "Webhook test failed.");
      }
    } catch {
      setWebhookResult("Network error testing webhook.");
    } finally {
      setTestingWebhook(false);
    }
  }

  function handleCopy(id: string, value: string) {
    navigator.clipboard?.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="space-y-8">
      {checkoutStatus === "success" && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs font-mono text-emerald-300">
          Subscription checkout completed! Your {plan.name} entitlements are active.
        </div>
      )}

      {/* Subscription Summary Card */}
      <div className="rounded-3xl border border-line bg-panel p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p className="eyebrow mb-1">Subscription &amp; Billing</p>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="font-display text-2xl text-ink">{plan.name}</h2>
            <span
              className="rounded-full px-3 py-0.5 font-mono text-xs font-bold border"
              style={{
                borderColor: `${plan.badgeColor}60`,
                backgroundColor: `${plan.badgeColor}20`,
                color: plan.badgeColor,
              }}
            >
              {planStatus}
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-dim">
            {plan.priceMonthly === 0
              ? "Free tier — upgrade anytime for unlimited AI synthesis and API quotas."
              : `$${(plan.priceMonthly / 100).toFixed(2)} / month • Active SaaS entitlement`}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/pricing" className="btn-primary text-xs px-5 py-2.5">
            Manage Plan
          </Link>
          <Link href="/app/profile" className="btn-ghost text-xs px-4 py-2.5">
            View Usage Telemetry
          </Link>
        </div>
      </div>

      {/* Live Usage & Quota Metering */}
      <div className="rounded-3xl border border-line bg-panel p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow mb-1 text-cyan">Usage &amp; Quotas</p>
            <h2 className="font-display text-2xl text-ink">Plan Metering</h2>
          </div>
          <span className="rounded-full border border-line bg-panel2 px-3 py-1 font-mono text-xs text-ink-dim">
            API Rate Limit: {usage.limits.apiRequestsPerMinute} req/min
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-line/70 bg-panel2/40 p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-ink-dim">AI Queries Today</span>
              <span className="font-mono text-ink">
                {usage.limits.aiQueriesPerDay === null
                  ? "Unlimited"
                  : `${usage.used.aiQueriesToday} / ${usage.limits.aiQueriesPerDay}`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-void overflow-hidden">
              <div
                className="h-full bg-pink transition-all"
                style={{
                  width: `${usage.limits.aiQueriesPerDay === null ? 15 : usage.percentages.aiQueries}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-line/70 bg-panel2/40 p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-ink-dim">Manga Studio Today</span>
              <span className="font-mono text-ink">
                {usage.limits.mangaGenerationsPerDay === null
                  ? "Unlimited"
                  : `${usage.used.mangaGenerationsToday} / ${usage.limits.mangaGenerationsPerDay}`}
              </span>
            </div>
            <div className="h-2 rounded-full bg-void overflow-hidden">
              <div
                className="h-full bg-cyan transition-all"
                style={{
                  width: `${usage.limits.mangaGenerationsPerDay === null ? 15 : usage.percentages.mangaGenerations}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-line/70 bg-panel2/40 p-4 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-ink-dim">Active API Keys</span>
              <span className="font-mono text-ink">
                {keys.length} / {usage.limits.maxApiKeys}
              </span>
            </div>
            <div className="h-2 rounded-full bg-void overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all"
                style={{
                  width: `${Math.min(100, Math.round((keys.length / usage.limits.maxApiKeys) * 100))}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Self-Serve API Keys & Webhook Tester */}
      <div className="rounded-3xl border border-line bg-panel p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow mb-1">Developer Gateway</p>
            <h2 className="font-display text-2xl text-ink">API Keys &amp; Webhooks</h2>
            <p className="text-xs text-ink-dim mt-1">
              Provision post-quantum gateway keys for REST/GraphQL v2 and test signed webhook delivery.
            </p>
          </div>
          <button
            type="button"
            disabled={testingWebhook}
            onClick={handleTestWebhook}
            className="btn-ghost text-xs px-4 py-2"
          >
            {testingWebhook ? "Signing..." : "Send Test Webhook"}
          </button>
        </div>

        {webhookResult && (
          <div className="rounded-xl border border-cyan/30 bg-cyan/10 p-3 font-mono text-xs text-cyan break-all">
            {webhookResult}
          </div>
        )}

        <form onSubmit={handleCreateKey} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={newAlias}
            onChange={(e) => setNewAlias(e.target.value)}
            placeholder="Key alias (e.g. production-edge)"
            className="flex-1 rounded-xl border border-line bg-void px-4 py-2.5 text-xs text-ink placeholder:text-ink-faint focus:border-pink focus:outline-none"
          />
          <button
            type="submit"
            disabled={creatingKey || !newAlias.trim()}
            className="btn-primary text-xs px-5 py-2.5 shrink-0"
          >
            {creatingKey ? "Provisioning..." : "Create API Key"}
          </button>
        </form>

        {keyMessage && (
          <p className="text-xs font-mono text-ink-dim">{keyMessage}</p>
        )}

        {keys.length > 0 ? (
          <div className="divide-y divide-line/60 rounded-2xl border border-line/70 bg-void/60">
            {keys.map((k) => (
              <div key={k.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4">
                <div>
                  <p className="text-xs font-semibold text-ink">{k.key_alias}</p>
                  <p className="font-mono text-[11px] text-ink-faint break-all">
                    {k.lattice_public_key.slice(0, 28)}... • {k.algorithm} • {k.rate_limit_rps} rps
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(k.id, k.lattice_public_key)}
                  className="btn-ghost text-[11px] px-3 py-1.5 self-start sm:self-auto"
                >
                  {copiedId === k.id ? "Copied ✓" : "Copy Key"}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-ink-faint">
            No API keys provisioned yet. Create one above to authenticate v2 API requests.
          </p>
        )}
      </div>

      {/* Workspace Preferences */}
      <form
        onSubmit={handleSavePreferences}
        className="rounded-3xl border border-line bg-panel p-6 sm:p-8 space-y-6"
      >
        <div>
          <h2 className="font-display text-2xl text-ink">Notification &amp; Privacy Controls</h2>
          <p className="text-xs text-ink-dim mt-1">
            Control how AniVerse delivers episode release alerts and personalized AI recommendations.
          </p>
        </div>

        {savedNotice && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-mono text-emerald-300">
            {savedNotice}
          </div>
        )}

        <div className="divide-y divide-line/60">
          <label className="flex items-center justify-between gap-4 py-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-ink">Episode Release Email Digest</p>
              <p className="text-xs text-ink-dim">Receive alerts when tracked anime air new episodes.</p>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="h-4 w-4 accent-pink"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-ink">Real-Time Push Notifications</p>
              <p className="text-xs text-ink-dim">Browser notifications for guild mentions and cron updates.</p>
            </div>
            <input
              type="checkbox"
              checked={episodePush}
              onChange={(e) => setEpisodePush(e.target.checked)}
              className="h-4 w-4 accent-pink"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-ink">Anime DNA &amp; Telemetry Indexing</p>
              <p className="text-xs text-ink-dim">Allow viewing history to refine personalized AI suggestions.</p>
            </div>
            <input
              type="checkbox"
              checked={telemetryOptIn}
              onChange={(e) => setTelemetryOptIn(e.target.checked)}
              className="h-4 w-4 accent-pink"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary text-xs px-6 py-2.5">
            Save Preferences
          </button>
        </div>
      </form>

      {/* Data Portability & Developer Access */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-line bg-panel p-6 space-y-4">
          <h3 className="font-display text-2xl text-ink">Data Portability</h3>
          <p className="text-xs text-ink-dim leading-relaxed">
            Export your AniVerse account metadata and {libraryCount} tracked library entries in portable JSON format.
          </p>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExportData}
            className="btn-ghost text-xs px-4 py-2.5"
          >
            {exporting ? "Preparing Export..." : "Export Account JSON"}
          </button>
        </div>

        <div className="rounded-3xl border border-line bg-panel p-6 space-y-4">
          <h3 className="font-display text-2xl text-ink">Developer API Access</h3>
          <p className="text-xs text-ink-dim leading-relaxed">
            Integrate with our REST, GraphQL, and Webhook gateway or review rate-limit quotas for your plan.
          </p>
          <Link href="/docs" className="btn-ghost inline-flex text-xs px-4 py-2.5">
            Open API Documentation →
          </Link>
        </div>
      </div>
    </div>
  );
}
