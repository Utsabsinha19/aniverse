"use client";

import React, { useState } from "react";
import { ZkIpExchange, calculateStreamingRoyaltyPayout } from "@/core/clients/zk-exchange";

interface ZkExchangeCardProps {
  exchange: ZkIpExchange;
  projectTitle?: string;
  projectGenre?: string;
  onTradeSuccess?: () => void;
}

export function ZkExchangeCard({
  exchange,
  projectTitle = "Singularity: Zero Horizon",
  projectGenre = "Cyberpunk Action",
  onTradeSuccess,
}: ZkExchangeCardProps) {
  const [sharesBuy, setSharesBuy] = useState<number>(exchange.fractional_shares_percentage || 1.0);
  const [isTrading, setIsTrading] = useState<boolean>(false);
  const [tradeConfirmed, setTradeConfirmed] = useState<boolean>(false);

  const pricePerPercent = exchange.share_price_usd || 10.0;
  const totalCostUsd = Math.round(sharesBuy * pricePerPercent * 100) / 100;
  const projectedRoyalty = calculateStreamingRoyaltyPayout(100000, sharesBuy);

  const handleTrade = async () => {
    setIsTrading(true);
    try {
      const res = await fetch("/api/exchange/trade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: exchange.project_id,
          investorId: exchange.investor_id || "investor-current",
          sharesPercentage: sharesBuy,
          sharePriceUsd: pricePerPercent,
        }),
      });

      if (res.ok) {
        setTradeConfirmed(true);
        if (onTradeSuccess) onTradeSuccess();
      }
    } catch (err) {
      console.error("Trade failed", err);
    } finally {
      setIsTrading(false);
    }
  };

  return (
    <div className="rounded-xl border border-white/10 bg-slate-950/70 backdrop-blur-md p-5 text-white hover:border-white/20 transition-all space-y-4">
      <div className="flex items-center justify-between">
        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
          {projectGenre}
        </span>
        <span className="text-[11px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
          ZK-SNARK PROTECTED
        </span>
      </div>

      <div>
        <h4 className="font-bold text-base tracking-wide text-slate-100">{projectTitle}</h4>
        <div className="text-xs text-slate-400 font-mono mt-1 truncate">
          Proof: {exchange.zk_ownership_proof}
        </div>
      </div>

      {/* Pricing & Share Slider */}
      <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 space-y-3">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-slate-400">Fractional Stake:</span>
          <span className="text-cyan-400 font-bold">{sharesBuy.toFixed(1)}%</span>
        </div>
        <input
          type="range"
          min="0.5"
          max="25.0"
          step="0.5"
          value={sharesBuy}
          onChange={(e) => setSharesBuy(parseFloat(e.target.value))}
          className="w-full accent-cyan-400 h-1.5 rounded bg-white/10 cursor-pointer"
        />

        <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-white/10 font-mono">
          <div>
            <div className="text-slate-400 text-[10px]">Cost:</div>
            <div className="text-emerald-400 font-bold">₹{totalCostUsd.toFixed(2)} INR</div>
          </div>
          <div>
            <div className="text-slate-400 text-[10px]">Est. Annual Royalty:</div>
            <div className="text-pink-400 font-bold">₹{projectedRoyalty.payoutUsd.toFixed(2)}/yr</div>
          </div>
        </div>
      </div>

      {/* Trade Button */}
      {tradeConfirmed ? (
        <div className="text-xs font-mono text-emerald-300 text-center py-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
          ✓ Fractional IP Ownership Acquired!
        </div>
      ) : (
        <button
          onClick={handleTrade}
          disabled={isTrading}
          className="w-full py-2 rounded-lg bg-gradient-to-r from-purple-500 to-cyan-500 text-white text-xs font-bold hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isTrading ? "Generating ZK Proof..." : `Acquire ${sharesBuy.toFixed(1)}% Stake (₹${totalCostUsd.toFixed(2)})`}
        </button>
      )}
    </div>
  );
}
