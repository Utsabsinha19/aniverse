"use client";

import React, { useState } from "react";
import {
  calculateFractionalSharesDistribution,
  FractionalStakeholder,
} from "@/core/clients/zk-vaults";
import { executeVaultPayoutAction } from "@/app/actions/zk-vaults";

interface Props {
  projectId?: string;
  vaultAddress?: string;
  initialBalance?: number;
  initialMerkleRoot?: string;
}

export const ZkVaultDashboard: React.FC<Props> = ({
  projectId = "proj-cyber-samurai-v22",
  vaultAddress = "0xzk_7b4fa89102c4_f89a",
  initialBalance = 48500.0,
  initialMerkleRoot = "0xroot_e849bca710294812",
}) => {
  const [balance, setBalance] = useState(initialBalance);
  const [payoutAmount, setPayoutAmount] = useState<string>("5000");
  const [isProcessing, setIsProcessing] = useState(false);
  const [recentProof, setRecentProof] = useState<string | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);

  const distribution: FractionalStakeholder[] = calculateFractionalSharesDistribution(
    parseFloat(payoutAmount) || balance
  );

  const handleExecutePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(payoutAmount);
    if (!amt || amt <= 0 || amt > balance) return;

    setIsProcessing(true);
    try {
      const fd = new FormData();
      fd.append("vaultId", "vlt-001-primary");
      fd.append("recipientId", "profile-creator-primary");
      fd.append("amount", amt.toString());

      const res = await executeVaultPayoutAction(fd);
      if (res.success && res.payout) {
        setRecentProof(res.payout.zk_proof_hash);
        setBalance((prev) => Math.max(0, prev - amt));
        setVerified(true);
      }
    } catch (err) {
      console.error("Payout error:", err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-pink-500/30 bg-gray-950/80 p-6 backdrop-blur-xl shadow-2xl shadow-pink-950/20 text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-pink-500 animate-ping" />
            <h2 className="text-xl font-bold tracking-wider text-pink-400">
              AniVault ZK-IP Smart Royalty Vault
            </h2>
          </div>
          <p className="text-xs text-gray-400 mt-1 font-mono">
            Vault: <span className="text-gray-300">{vaultAddress}</span> | Merkle Root:{" "}
            <span className="text-cyan-400">{initialMerkleRoot}</span>
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-gray-400 uppercase tracking-wider">Vault Balance</span>
          <div className="text-2xl font-mono font-extrabold text-green-400">
            ₹{balance.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Stakeholder Shares Breakdown */}
      <div className="my-6">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Automated Micro-Equity Distribution Model
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {distribution.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-gray-800 bg-gray-900/40 hover:border-pink-500/40 transition-colors"
            >
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">
                {item.role.replace(/_/g, " ")}
              </span>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-lg font-mono font-bold text-white">
                  ₹{item.payoutUsd.toLocaleString()}
                </span>
                <span className="text-xs font-mono font-semibold text-pink-400">
                  {item.sharePercentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payout Trigger Form */}
      <form onSubmit={handleExecutePayout} className="p-4 rounded-xl bg-gray-900/60 border border-gray-800">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-full sm:w-1/2">
            <label className="block text-xs font-medium text-gray-400 mb-1">
              Trigger Automated Payout (₹ INR)
            </label>
            <input
              type="number"
              value={payoutAmount}
              onChange={(e) => setPayoutAmount(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-gray-950 border border-gray-700 text-white font-mono text-sm focus:border-pink-500 focus:outline-none"
              placeholder="5000"
              min="1"
              max={balance}
            />
          </div>
          <div className="w-full sm:w-1/2 sm:mt-5">
            <button
              type="submit"
              disabled={isProcessing || balance <= 0}
              className="w-full px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-400 hover:to-purple-500 text-white font-bold text-sm tracking-wide transition-all shadow-lg shadow-pink-500/20 disabled:opacity-50"
            >
              {isProcessing ? "Generating ZK-SNARK Proof..." : "Execute Cryptographic Payout"}
            </button>
          </div>
        </div>

        {recentProof && (
          <div className="mt-4 p-3 rounded-lg bg-black/60 border border-green-500/30 text-xs">
            <div className="flex items-center gap-2 text-green-400 font-semibold mb-1">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              ZK-SNARK Payout Proof Verified
            </div>
            <p className="font-mono text-gray-400 break-all text-[11px]">{recentProof}</p>
          </div>
        )}
      </form>
    </div>
  );
};
