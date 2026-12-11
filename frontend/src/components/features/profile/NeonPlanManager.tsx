"use client"

import React, { useState, useTransition } from "react"
import { PLAN_TIERS, UserPlanTier } from "@/core/clients/neon-auth"
import { changeUserPlanAction } from "@/app/actions/neon-auth"

interface NeonPlanManagerProps {
  initialPlanTier: UserPlanTier
  initialPlanStatus?: string
}

export function NeonPlanManager({
  initialPlanTier,
  initialPlanStatus = "ACTIVE",
}: NeonPlanManagerProps) {
  const [currentTier, setCurrentTier] = useState<UserPlanTier>(initialPlanTier)
  const [status, setStatus] = useState<string>(initialPlanStatus)
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  )

  const handleTierChange = (newTier: UserPlanTier) => {
    if (newTier === currentTier) return

    setMessage(null)
    startTransition(async () => {
      const res = await changeUserPlanAction(newTier)
      if (res.success && res.profile) {
        setCurrentTier(res.profile.plan_tier)
        setStatus(res.profile.plan_status)
        setMessage({
          type: "success",
          text: `🎉 Successfully switched to ${PLAN_TIERS[newTier].name}! Your benefits are active.`,
        })
      } else {
        setMessage({
          type: "error",
          text: res.error || "Failed to switch plan tier. Please try again.",
        })
      }
    })
  }

  return (
    <div className="rounded-3xl border border-line/80 bg-panel/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
      {/* Background neon ambient glow */}
      <div
        className="absolute -top-24 -right-24 h-64 w-64 rounded-full blur-3xl pointer-events-none opacity-20"
        style={{ backgroundColor: PLAN_TIERS[currentTier].badgeColor }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="font-display text-2xl text-ink">AniVerse Membership Tier</h2>
            <span
              className="px-3 py-0.5 rounded-full text-xs font-mono font-bold tracking-wider uppercase border shadow-sm"
              style={{
                borderColor: `${PLAN_TIERS[currentTier].badgeColor}60`,
                backgroundColor: `${PLAN_TIERS[currentTier].badgeColor}20`,
                color: PLAN_TIERS[currentTier].badgeColor,
              }}
            >
              {PLAN_TIERS[currentTier].name} • {status}
            </span>
          </div>
          <p className="text-sm text-ink-dim mt-1">
            Powered by Neon Cloud PostgreSQL. Switch plans instantly to unlock high-definition streaming, 3D metaverse access, and studio tools.
          </p>
        </div>
      </div>

      {message && (
        <div
          className={`p-3.5 rounded-xl mb-6 text-xs font-mono border ${
            message.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {(Object.keys(PLAN_TIERS) as UserPlanTier[]).map((tierKey) => {
          const plan = PLAN_TIERS[tierKey]
          const isSelected = currentTier === tierKey

          return (
            <div
              key={tierKey}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-300 relative ${
                isSelected
                  ? "border-pink shadow-lg shadow-pink/10 bg-panel2/80 ring-1 ring-pink"
                  : "border-line/60 bg-panel2/40 hover:border-line hover:bg-panel2/60"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md"
                    style={{
                      backgroundColor: `${plan.badgeColor}15`,
                      color: plan.badgeColor,
                    }}
                  >
                    {plan.name}
                  </span>
                  {isSelected && (
                    <span className="text-[10px] font-mono uppercase bg-pink/20 text-pink border border-pink/30 px-2 py-0.5 rounded-full font-bold">
                      Current
                    </span>
                  )}
                </div>

                <div className="my-3">
                  <span className="font-display text-3xl text-ink">
                    ₹{plan.priceMonthly.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-ink-dim"> / month</span>
                </div>

                <ul className="space-y-2 mb-6 text-xs text-ink-dim">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-cyan text-sm">✓</span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isPending || isSelected}
                onClick={() => handleTierChange(tierKey)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold font-mono tracking-wide transition-all ${
                  isSelected
                    ? "bg-line/40 text-ink-dim cursor-default"
                    : "bg-cyan/10 hover:bg-cyan text-cyan hover:text-slate-950 border border-cyan/30 hover:shadow-cyan/20 hover:shadow-lg active:scale-95"
                }`}
              >
                {isPending
                  ? "Processing..."
                  : isSelected
                  ? "Active Plan"
                  : `Switch to ${plan.name}`}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
