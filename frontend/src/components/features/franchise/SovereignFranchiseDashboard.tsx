"use client";

import React, { useState } from "react";
import {
  registerSovereignFranchiseAction,
  fetchSovereignFranchisesAction,
} from "@/app/actions/sovereign-franchise";
import {
  calculateWatcherYieldPayout,
  WatcherYieldPayout,
  SovereignFranchiseLedger,
} from "@/core/clients/sovereign-franchise";

export const SovereignFranchiseDashboard: React.FC = () => {
  const [franchiseName, setFranchiseName] = useState("Neo Tokyo Cybernetics Anime Syndicate");
  const [initialTreasury, setInitialTreasury] = useState(750000);
  const [userWatchHours, setUserWatchHours] = useState(14.5);
  const [tokenStakeAnv, setTokenStakeAnv] = useState(5000);
  const [isDeploying, setIsDeploying] = useState(false);
  const [activeLedgerId, setActiveLedgerId] = useState<string | null>(null);
  const [claimedPayoutTotal, setClaimedPayoutTotal] = useState(0);
  const [claimToast, setClaimToast] = useState(false);

  const [franchises, setFranchises] = useState<SovereignFranchiseLedger[]>([
    {
      id: "fc-001",
      franchise_name: "Neo Tokyo Cybernetics Anime Syndicate",
      autonomous_treasury_balance: 750000,
      total_episodes_generated: 14,
      governance_state: {
        status: "YIELD_DISTRIBUTION",
        aiDirectorModel: "gpt-4o-mini-showrunner",
        merchandisingEnabled: true,
        activeStakersCount: 14280,
      },
      created_at: "3 days ago",
    },
    {
      id: "fc-002",
      franchise_name: "Aether Valkyrie: Infinite Genesis",
      autonomous_treasury_balance: 1450000,
      total_episodes_generated: 26,
      governance_state: {
        status: "AUTONOMOUS_EXPANSION",
        aiDirectorModel: "claude-3-5-sonnet-anime",
        merchandisingEnabled: true,
        activeStakersCount: 28400,
      },
      created_at: "1 week ago",
    },
    {
      id: "fc-003",
      franchise_name: "Ghost Blade: Ronin of Shinjuku",
      autonomous_treasury_balance: 420000,
      total_episodes_generated: 8,
      governance_state: {
        status: "COMMUNITY_VOTING",
        aiDirectorModel: "aniverse-singularity-swarm-v24",
        merchandisingEnabled: false,
        activeStakersCount: 6200,
      },
      created_at: "2 weeks ago",
    },
  ]);

  const sampleYield: WatcherYieldPayout = calculateWatcherYieldPayout(
    initialTreasury,
    userWatchHours,
    100000
  );

  const handleRegister = async () => {
    setIsDeploying(true);
    try {
      const fd = new FormData();
      fd.append("franchiseName", franchiseName);
      fd.append("initialTreasury", initialTreasury.toString());

      const res = await registerSovereignFranchiseAction(fd);
      const newLedger: SovereignFranchiseLedger = {
        id: res.franchise?.id || `sovereign_fc_${Date.now().toString(16)}`,
        franchise_name: franchiseName,
        autonomous_treasury_balance: initialTreasury,
        total_episodes_generated: 1,
        governance_state: {
          status: "AUTONOMOUS_EXPANSION",
          aiDirectorModel: "aniverse-singularity-v24",
          merchandisingEnabled: true,
          activeStakersCount: 1,
        },
        created_at: "Just now",
      };

      setActiveLedgerId(newLedger.id);
      setFranchises((prev) => [newLedger, ...prev]);

      const listRes = await fetchSovereignFranchisesAction();
      if (listRes.success && listRes.franchises && listRes.franchises.length > 0) {
        setFranchises(listRes.franchises);
      }
    } catch (err) {
      console.error("Franchise registration error:", err);
      const fallbackId = `sovereign_fc_${Date.now().toString(16)}`;
      setActiveLedgerId(fallbackId);
    } finally {
      setIsDeploying(false);
    }
  };

  const handleClaimYield = () => {
    setClaimedPayoutTotal((prev) => prev + sampleYield.payoutUsd);
    setClaimToast(true);
    setTimeout(() => setClaimToast(false), 3000);
  };

  return (
    <div className="space-y-8 text-white">
      {/* Top Banner */}
      <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-gray-950 via-gray-900 to-black p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-emerald-950/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-gray-800 pb-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="flex h-3.5 w-3.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500" />
              </span>
              <h2 className="text-2xl font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                AniFranchise Sovereign Autonomous Ledgers
              </h2>
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-0.5 text-xs font-mono font-semibold text-emerald-300">
                Zero-Human Franchises V24
              </span>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 max-w-3xl leading-relaxed">
              Self-governing AI media franchises that autonomously script, fund, render, and distribute
              anime episodes and manga chapters. Programmatically streams royalty yields to community
              token stakers based on verified watch time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleRegister}
              disabled={isDeploying}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 hover:from-emerald-300 hover:to-cyan-400 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/25 disabled:opacity-50 flex items-center gap-2"
            >
              <span>🏛️</span>
              <span>{isDeploying ? "Deploying Syndicate..." : "Deploy Sovereign Franchise"}</span>
            </button>
          </div>
        </div>

        {/* Autonomous Treasury Breakdown Visualizer */}
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-2">
              <span>💰</span>
              <span>Autonomous Treasury Capital Allocation (₹{initialTreasury.toLocaleString()} INR)</span>
            </h3>
            <span className="text-[11px] font-mono text-gray-400">
              Verified Staker Dividend Pool: <strong className="text-emerald-400 font-bold">₹{(initialTreasury * 0.1).toLocaleString()} INR (10%)</strong>
            </span>
          </div>

          {/* Allocation Progress Bar */}
          <div className="h-4 w-full bg-gray-900 rounded-full overflow-hidden flex border border-gray-800 p-0.5">
            <div
              style={{ width: "50%" }}
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-l-full relative group cursor-pointer"
              title="Autonomous GPU Production (50%)"
            />
            <div
              style={{ width: "25%" }}
              className="h-full bg-gradient-to-r from-teal-500 to-cyan-500 relative group cursor-pointer"
              title="Global Marketing Swarm (25%)"
            />
            <div
              style={{ width: "10%" }}
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 relative group cursor-pointer"
              title="Community Watcher Dividends (10%)"
            />
            <div
              style={{ width: "15%" }}
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-r-full relative group cursor-pointer"
              title="Treasury Liquidity Reserve (15%)"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
            <div className="p-3 rounded-xl border border-gray-800 bg-black/40">
              <span className="text-[10px] font-mono text-gray-400 block uppercase">1. GPU Production (50%)</span>
              <span className="font-mono text-xs font-bold text-emerald-300">
                ₹{(initialTreasury * 0.5).toLocaleString()} INR
              </span>
            </div>
            <div className="p-3 rounded-xl border border-gray-800 bg-black/40">
              <span className="text-[10px] font-mono text-gray-400 block uppercase">2. Marketing Swarm (25%)</span>
              <span className="font-mono text-xs font-bold text-teal-300">
                ₹{(initialTreasury * 0.25).toLocaleString()} INR
              </span>
            </div>
            <div className="p-3 rounded-xl border border-gray-800 bg-black/40">
              <span className="text-[10px] font-mono text-gray-400 block uppercase">3. Watcher Dividends (10%)</span>
              <span className="font-mono text-xs font-bold text-cyan-300">
                ₹{(initialTreasury * 0.1).toLocaleString()} INR
              </span>
            </div>
            <div className="p-3 rounded-xl border border-gray-800 bg-black/40">
              <span className="text-[10px] font-mono text-gray-400 block uppercase">4. DAO Reserve (15%)</span>
              <span className="font-mono text-xs font-bold text-purple-300">
                ₹{(initialTreasury * 0.15).toLocaleString()} INR
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Controls & Staking Simulator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Form Controls & Staking Calculator */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6 backdrop-blur-xl space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <span>⚡</span>
              <span>Deploy Autonomous Franchise & Staking Parameters</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Franchise Identifier
              </label>
              <input
                type="text"
                value={franchiseName}
                onChange={(e) => setFranchiseName(e.target.value)}
                className="w-full bg-gray-900 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-emerald-300 font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-gray-300">Initial Autonomous Treasury</span>
                <span className="font-mono text-emerald-400 font-bold">
                  ₹{initialTreasury.toLocaleString()} INR
                </span>
              </div>
              <input
                type="range"
                min={100000}
                max={5000000}
                step={50000}
                value={initialTreasury}
                onChange={(e) => setInitialTreasury(parseInt(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-semibold text-gray-300">Verified Watch Hours</span>
                  <span className="font-mono text-teal-400 font-bold">{userWatchHours} hrs</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={0.5}
                  value={userWatchHours}
                  onChange={(e) => setUserWatchHours(parseFloat(e.target.value))}
                  className="w-full accent-teal-400"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="font-semibold text-gray-300">Community Token Stake</span>
                  <span className="font-mono text-cyan-400 font-bold">{tokenStakeAnv.toLocaleString()} $ANV</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={50000}
                  step={500}
                  value={tokenStakeAnv}
                  onChange={(e) => setTokenStakeAnv(parseInt(e.target.value))}
                  className="w-full accent-cyan-400"
                />
              </div>
            </div>
          </div>

          {/* AI Showrunner Autonomous Swarm Log */}
          <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6 backdrop-blur-xl">
            <h3 className="text-xs font-mono uppercase tracking-wider text-teal-400 font-bold flex items-center justify-between mb-4">
              <span>Autonomous AI Showrunner Swarm Activity</span>
              <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
            </h3>

            <div className="space-y-2.5 font-mono text-xs">
              <div className="p-3 rounded-xl border border-gray-800/80 bg-black/40 flex items-start gap-3">
                <span className="text-emerald-400 mt-0.5">●</span>
                <div>
                  <div className="text-gray-200">
                    AI Director Swarm generated Episode 15 storyboard on Modal GPU Cluster
                  </div>
                  <div className="text-[10px] text-gray-500">2 minutes ago · 1,440 frames at 4K</div>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-gray-800/80 bg-black/40 flex items-start gap-3">
                <span className="text-cyan-400 mt-0.5">●</span>
                <div>
                  <div className="text-gray-200">
                    Programmatically streamed ₹75,000 dividend to 14,280 community stakers
                  </div>
                  <div className="text-[10px] text-gray-500">18 minutes ago · Epoch 42 distribution complete</div>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-gray-800/80 bg-black/40 flex items-start gap-3">
                <span className="text-purple-400 mt-0.5">●</span>
                <div>
                  <div className="text-gray-200">
                    Synthesized multi-language neural dubbing across 12 vocal tracks in parallel
                  </div>
                  <div className="text-[10px] text-gray-500">1 hour ago · 99.4% lip-sync alignment</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dividend Claim & Active Franchises */}
        <div className="space-y-6">
          {/* Dividend Payout Card */}
          <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6 backdrop-blur-xl">
            <h3 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold mb-4 flex items-center justify-between">
              <span>Your Watcher Yield Dividend</span>
              <span className="text-[10px] font-mono text-cyan-400">APY: ~18.4%</span>
            </h3>

            <div className="space-y-3 p-4 rounded-xl bg-black/50 border border-gray-800 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Calculated Payout</span>
                <span className="font-mono text-base font-extrabold text-emerald-400">
                  ₹{sampleYield.payoutUsd.toFixed(2)} INR
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-400">Community Share</span>
                <span className="font-mono text-teal-300 font-bold">
                  {sampleYield.communitySharePercentage}% of Pool
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-400">Token Stake Bonus</span>
                <span className="font-mono text-cyan-400 font-bold">
                  +₹{(tokenStakeAnv * 0.002).toFixed(2)} INR / month
                </span>
              </div>

              <div className="pt-2 border-t border-gray-800 flex justify-between items-center">
                <span className="text-gray-400">Claimed This Session</span>
                <span className="font-mono font-bold text-gray-200">
                  ₹{claimedPayoutTotal.toFixed(2)} INR
                </span>
              </div>
            </div>

            <button
              onClick={handleClaimYield}
              className="mt-4 w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20"
            >
              Claim Simulated Dividends
            </button>

            {claimToast && (
              <div className="mt-2 text-center text-xs font-mono text-emerald-400 animate-in fade-in">
                ✓ ₹{sampleYield.payoutUsd.toFixed(2)} INR successfully claimed!
              </div>
            )}
          </div>

          {/* Active Sovereign Franchises List */}
          <div className="rounded-2xl border border-gray-800 bg-gray-950/80 p-6 backdrop-blur-xl">
            <h3 className="text-xs font-mono uppercase tracking-wider text-purple-400 font-bold mb-3 flex items-center justify-between">
              <span>Active Franchises ({franchises.length})</span>
            </h3>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {franchises.map((fc) => (
                <div
                  key={fc.id}
                  className="p-3 rounded-xl border border-gray-800/80 bg-black/40 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-200 truncate max-w-[180px]">
                      {fc.franchise_name}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-emerald-400">
                      ₹{fc.autonomous_treasury_balance.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-gray-400 font-mono">
                    <span>{fc.total_episodes_generated} Episodes Gen</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full border border-teal-500/30 bg-teal-950/30 text-teal-300">
                      {fc.governance_state.status || "ACTIVE"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
