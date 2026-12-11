"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PLAN_TIERS, type UserPlanTier } from "@/core/clients/neon-auth";
import { changeUserPlanAction } from "@/app/actions/neon-auth";

interface PricingClientProps {
  isAuthenticated: boolean;
  currentTier: UserPlanTier;
}

const TIER_META: Record<
  UserPlanTier,
  {
    tagline: string;
    popular?: boolean;
    cta: string;
    limits: string[];
  }
> = {
  FREE: {
    tagline: "Essential anime discovery, watchlist sync, and community access.",
    cta: "Start Free",
    limits: ["1080p metadata & trailers", "12 AI queries / day", "Standard rate limit (30 req/min)"],
  },
  OTAKU_PRO: {
    tagline: "For dedicated fans who want ad-free AI discovery and Manga synthesis.",
    popular: true,
    cta: "Upgrade to Otaku Pro",
    limits: ["Unlimited AI Companion & DNA", "Unlimited Manga Script & Panels", "Priority Jikan & Vector Cache"],
  },
  KAIJU_ELITE: {
    tagline: "High-throughput creative suite with spatial guilds and neural dubbing.",
    cta: "Go Kaiju Elite",
    limits: ["Custom Spatial Guild Rooms", "Real-time Voice Lip-Sync", "Dedicated Edge Webhook Quota"],
  },
  STUDIO_CREATOR: {
    tagline: "Full commercial studio infrastructure, GPU priority, and API gateway.",
    cta: "Launch Studio Creator",
    limits: ["Commercial License", "Dedicated GPU Queue", "10,000 req/min Gateway SLA"],
  },
};

const COMPARISON_ROWS = [
  { feature: "AI Companion & Semantic Search", free: "12 / day", pro: "Unlimited", elite: "Unlimited", studio: "Unlimited + Priority" },
  { feature: "Anime DNA & Watchlist Sync", free: "Included", pro: "Included", elite: "Included", studio: "Multi-Workspace" },
  { feature: "Manga Studio Generations", free: "12 / day", pro: "Unlimited", elite: "Unlimited", studio: "Commercial Rights" },
  { feature: "Spatial Guild Rooms", free: "Join Only", pro: "VIP Pass", elite: "Custom Rooms", studio: "Private Clusters" },
  { feature: "Neural Dubbing & Voice Synth", free: "—", pro: "Preview", elite: "Real-Time", studio: "Multi-Character Clone" },
  { feature: "Developer API & Webhooks", free: "30 req/min", pro: "120 req/min", elite: "600 req/min", studio: "10,000 req/min SLA" },
  { feature: "Support & SLA", free: "Community", pro: "Email (24h)", elite: "Priority (4h)", studio: "Dedicated Engineer" },
];

const FAQS = [
  {
    q: "Can I switch or cancel my subscription at any time?",
    a: "Yes. Plan upgrades take effect immediately in your Neon PostgreSQL profile, and you can downgrade or cancel at any time with zero lock-in.",
  },
  {
    q: "What is included in the Annual billing discount?",
    a: "Annual billing saves 20% across all paid tiers (Otaku Pro, Kaiju Elite, and Studio Creator) and unlocks priority onboarding.",
  },
  {
    q: "Do Studio Creator plans include API & Webhook access?",
    a: "Yes. Studio Creator includes full access to the v2 REST & GraphQL APIs, signed webhooks, and post-quantum gateway keys.",
  },
  {
    q: "Is my watchlist and Anime DNA data exportable?",
    a: "Yes. You can export your entire library, watch history, and preferences in JSON format anytime from Account Settings.",
  },
];

export default function PricingClient({
  isAuthenticated,
  currentTier: initialTier,
}: PricingClientProps) {
  const router = useRouter();
  const [annual, setAnnual] = useState(true);
  const [currentTier, setCurrentTier] = useState<UserPlanTier>(initialTier);
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  function formatPrice(cents: number) {
    if (cents === 0) return "$0";
    const monthlyDollars = cents / 100;
    const effective = annual ? monthlyDollars * 0.8 : monthlyDollars;
    return `$${effective.toFixed(2)}`;
  }

  function handleSelectPlan(tier: UserPlanTier) {
    if (!isAuthenticated) {
      router.push(`/login?callbackUrl=/pricing`);
      return;
    }
    if (tier === currentTier) return;

    setFeedback(null);
    startTransition(async () => {
      try {
        const checkoutRes = await fetch("/api/billing/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            plan_tier: tier,
            billing_cycle: annual ? "annual" : "monthly",
          }),
        });
        const checkoutData = await checkoutRes.json().catch(() => null);

        if (checkoutRes.ok && checkoutData?.mode === "stripe_checkout" && checkoutData?.url) {
          window.location.href = checkoutData.url;
          return;
        }
      } catch {
        // Fall back to direct tier switch if billing checkout endpoint is unavailable
      }

      const res = await changeUserPlanAction(tier);
      if (res.success && res.profile) {
        setCurrentTier(res.profile.plan_tier);
        setFeedback({
          type: "success",
          text: `Plan updated to ${PLAN_TIERS[tier].name}. All tier entitlements are now active.`,
        });
      } else {
        setFeedback({
          type: "error",
          text: res.error || "Unable to update plan right now. Please try again.",
        });
      }
    });
  }

  return (
    <div className="space-y-16">
      {/* Header & Billing Toggle */}
      <div className="text-center max-w-3xl mx-auto space-y-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-pink/30 bg-pink/10 px-4 py-1 text-xs font-mono uppercase tracking-widest text-pink">
          SaaS Plans &amp; Entitlements
        </span>
        <h1 className="font-display text-4xl sm:text-6xl tracking-wide text-ink">
          Scale Your <span className="text-pink">AniVerse</span> Experience
        </h1>
        <p className="text-sm sm:text-base text-ink-dim leading-relaxed">
          Start free with core anime discovery and watchlist sync, or unlock unlimited AI synthesis, spatial rooms, and enterprise APIs.
        </p>

        {/* Billing Toggle */}
        <div className="inline-flex items-center gap-3 rounded-full border border-line bg-panel p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => setAnnual(false)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              !annual ? "bg-pink text-white shadow-sm" : "text-ink-dim hover:text-ink"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnual(true)}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              annual ? "bg-pink text-white shadow-sm" : "text-ink-dim hover:text-ink"
            }`}
          >
            <span>Annual</span>
            <span className="rounded-full bg-cyan/20 px-2 py-0.5 font-mono text-[10px] text-cyan">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`max-w-2xl mx-auto rounded-2xl border p-4 text-center text-xs font-mono ${
            feedback.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {(Object.keys(PLAN_TIERS) as UserPlanTier[]).map((tierKey) => {
          const plan = PLAN_TIERS[tierKey];
          const meta = TIER_META[tierKey];
          const isCurrent = isAuthenticated && currentTier === tierKey;

          return (
            <div
              key={tierKey}
              className={`relative flex flex-col justify-between rounded-3xl border p-6 transition-all duration-200 ${
                meta.popular
                  ? "border-pink bg-panel shadow-xl shadow-pink/10 ring-1 ring-pink/40"
                  : "border-line bg-panel/80 hover:border-line/80"
              }`}
            >
              {meta.popular && (
                <span className="absolute -top-3 left-6 rounded-full bg-gradient-to-r from-pink to-rose-500 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow">
                  Most Popular
                </span>
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-2xl text-ink">{plan.name}</h2>
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: plan.badgeColor }}
                  />
                </div>
                <p className="mt-2 text-xs text-ink-dim leading-relaxed min-h-[2.5rem]">
                  {meta.tagline}
                </p>

                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl text-ink">
                    {formatPrice(plan.priceMonthly)}
                  </span>
                  <span className="text-xs text-ink-faint">
                    / month {annual && plan.priceMonthly > 0 ? "(billed yearly)" : ""}
                  </span>
                </div>

                <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-xs text-ink-dim">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <span className="text-cyan font-bold mt-0.5">✓</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                  {meta.limits.map((lim) => (
                    <li key={lim} className="flex items-start gap-2 text-ink-faint">
                      <span className="text-pink font-bold mt-0.5">•</span>
                      <span>{lim}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isCurrent || isPending}
                onClick={() => handleSelectPlan(tierKey)}
                className={`mt-8 w-full rounded-xl px-4 py-3 text-xs font-bold transition-all ${
                  isCurrent
                    ? "cursor-default border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : meta.popular
                    ? "bg-gradient-to-r from-pink to-rose-500 text-white shadow-md shadow-pink/25 hover:opacity-95"
                    : "border border-line bg-panel2 text-ink hover:border-pink/50 hover:text-pink"
                }`}
              >
                {isCurrent ? "Current Active Plan" : isPending ? "Updating..." : meta.cta}
              </button>
            </div>
          );
        })}
      </div>

      {/* Feature Comparison Matrix */}
      <div className="rounded-3xl border border-line bg-panel p-6 sm:p-8 overflow-x-auto">
        <div className="mb-6">
          <p className="eyebrow mb-1">Full Comparison</p>
          <h2 className="font-display text-3xl text-ink">Compare Capabilities</h2>
        </div>
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-line text-ink-faint font-mono uppercase">
              <th className="py-3 pr-4">Capability</th>
              <th className="py-3 px-3">Free Scout</th>
              <th className="py-3 px-3 text-pink">Otaku Pro</th>
              <th className="py-3 px-3">Kaiju Elite</th>
              <th className="py-3 pl-3">Studio Creator</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.feature} className="hover:bg-panel2/40 transition-colors">
                <td className="py-3.5 pr-4 font-semibold text-ink">{row.feature}</td>
                <td className="py-3.5 px-3 text-ink-dim">{row.free}</td>
                <td className="py-3.5 px-3 font-semibold text-ink">{row.pro}</td>
                <td className="py-3.5 px-3 text-ink-dim">{row.elite}</td>
                <td className="py-3.5 pl-3 text-cyan font-medium">{row.studio}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Enterprise Banner + FAQ */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-cyan/30 bg-gradient-to-br from-panel2 via-panel to-void p-8 flex flex-col justify-between">
          <div>
            <p className="eyebrow mb-2 text-cyan">Enterprise &amp; Studios</p>
            <h3 className="font-display text-3xl text-ink">Need Dedicated Infrastructure?</h3>
            <p className="mt-3 text-sm text-ink-dim leading-relaxed">
              We provision isolated Neon Postgres branches, custom SLA guarantees, SSO/SAML authentication, and high-concurrency GPU render clusters for anime studios and media networks.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/docs" className="btn-primary text-xs px-5 py-2.5">
              Explore API Docs
            </Link>
            <Link href="/status" className="btn-ghost text-xs px-5 py-2.5">
              View Live SLA Status
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-panel p-8 space-y-3">
          <h3 className="font-display text-2xl text-ink mb-4">Frequently Asked Questions</h3>
          {FAQS.map((item, idx) => (
            <div key={item.q} className="rounded-xl border border-line/70 bg-panel2/40 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-ink hover:text-pink transition-colors"
              >
                <span>{item.q}</span>
                <span className="font-mono text-ink-faint">{openFaq === idx ? "−" : "+"}</span>
              </button>
              {openFaq === idx && (
                <p className="px-4 pb-3 text-xs text-ink-dim leading-relaxed border-t border-line/40 pt-2">
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
