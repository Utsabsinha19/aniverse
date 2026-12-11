"use client";

import React, { useState } from "react";
import {
  SovereignCoopTokenState,
  calculateStakingYield,
} from "@/core/clients/sovereign-coop";

interface SovereignStakingCardProps {
  initialState?: SovereignCoopTokenState;
  userId?: string;
  onStakeSuccess?: () => void;
}

export function SovereignStakingCard({
  initialState = {
    id: "sov-init",
    user_id: "user-creator-1",
    token_balance: 750.0,
    staked_amount: 250.0,
    reward_yield_apr: 14.5,
  },
  userId = "user-creator-1",
  onStakeSuccess,
}: SovereignStakingCardProps) {
  const [tokenState, setTokenState] = useState<SovereignCoopTokenState>(initialState);
  const [stakeInput, setStakeInput] = useState<number>(50.0);
  const [isStaking, setIsStaking] = useState<boolean>(false);

  const yieldCalc = calculateStakingYield(tokenState.staked_amount, tokenState.reward_yield_apr);

  const handleStake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (stakeInput <= 0 || stakeInput > tokenState.token_balance || isStaking) return;

    setIsStaking(true);
    try {
      const res = await fetch("/api/sovereign/stake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          amount: stakeInput,
        }),
      });

      if (res.ok) {
        setTokenState((prev) => ({
          ...prev,
          staked_amount: prev.staked_amount + stakeInput,
          token_balance: prev.token_balance - stakeInput,
        }));
        setStakeInput(10.0);
        if (onStakeSuccess) onStakeSuccess();
      }
    } catch (err) {
      console.error("Staking failed", err);
    } finally {
      setIsStaking(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-xl p-6 shadow-2xl text-white space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
            <h3 className="text-xl font-bold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-300 to-yellow-500">
              AniSovereign Token — Creator Staking Ledger
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Zero-Knowledge Sovereign Co-Op Governance & Micro-Equity Yields
          </p>
        </div>

        <div className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold">
          APR: {tokenState.reward_yield_apr}% Yield
        </div>
      </div>

      {/* Balance & Staking Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-xs text-slate-400">Available Balance</div>
          <div className="text-xl font-bold font-mono text-white">
            {tokenState.token_balance.toFixed(2)} $SOV
          </div>
          <div className="text-[11px] text-slate-500">Unlocked & Liquid</div>
        </div>

        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-xs text-slate-400">Staked in Co-Op Pool</div>
          <div className="text-xl font-bold font-mono text-amber-400">
            {tokenState.staked_amount.toFixed(2)} $SOV
          </div>
          <div className="text-[11px] text-emerald-400">Active Yield Accrual</div>
        </div>

        <div className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-xs text-slate-400">Projected 30-Day Gain</div>
          <div className="text-xl font-bold font-mono text-cyan-400">
            +{yieldCalc.projectedThirtyDayGain.toFixed(2)} $SOV
          </div>
          <div className="text-[11px] text-slate-500">Daily: +{yieldCalc.dailyRewardTokens.toFixed(3)}/day</div>
        </div>
      </div>

      {/* Stake Input Form */}
      <form onSubmit={handleStake} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
        <div className="flex justify-between text-xs">
          <span className="text-slate-300 font-medium">Stake Additional Sovereign Tokens</span>
          <button
            type="button"
            onClick={() => setStakeInput(tokenState.token_balance)}
            className="text-amber-400 hover:text-amber-300 font-mono text-[11px]"
          >
            Max: {tokenState.token_balance.toFixed(2)}
          </button>
        </div>

        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            max={tokenState.token_balance}
            step="1"
            value={stakeInput}
            onChange={(e) => setStakeInput(parseFloat(e.target.value) || 0)}
            className="flex-1 rounded-lg bg-black/40 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
          />
          <button
            type="submit"
            disabled={isStaking || stakeInput <= 0 || stakeInput > tokenState.token_balance}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            {isStaking ? "Staking..." : `Stake ${stakeInput} $SOV`}
          </button>
        </div>
      </form>
    </div>
  );
}
