import React from "react";
import { Metadata } from "next";
import { ZkExchangeCard } from "@/components/features/exchange/ZkExchangeCard";
import { ZkIpExchange } from "@/core/clients/zk-exchange";

export const metadata: Metadata = {
  title: "AniExchange ZK Ledger — Fractional Anime IP Marketplace | AniVerse",
  description: "Invest in, license, and fractionalize upcoming manga and anime franchises with cryptographic zero-knowledge ownership proofs.",
};

const mockListings: Array<{ exchange: ZkIpExchange; title: string; genre: string }> = [
  {
    exchange: {
      id: "ex-1",
      project_id: "proj-singularity-01",
      investor_id: "investor-pool-1",
      fractional_shares_percentage: 5.0,
      zk_ownership_proof: "zk-snark-ip-7f9a2e104b68",
      share_price_usd: 25.0,
    },
    title: "Singularity: Zero Horizon",
    genre: "Cyberpunk Action",
  },
  {
    exchange: {
      id: "ex-2",
      project_id: "proj-spirit-blade",
      investor_id: "investor-pool-2",
      fractional_shares_percentage: 10.0,
      zk_ownership_proof: "zk-snark-ip-3b8c199df04a",
      share_price_usd: 15.0,
    },
    title: "Blade of the Celestial Kitsune",
    genre: "Fantasy Shonen",
  },
  {
    exchange: {
      id: "ex-3",
      project_id: "proj-mech-valkyrie",
      investor_id: "investor-pool-3",
      fractional_shares_percentage: 2.5,
      zk_ownership_proof: "zk-snark-ip-98a4e512cb33",
      share_price_usd: 40.0,
    },
    title: "Valkyrie Protocol: 2099",
    genre: "Mecha Sci-Fi",
  },
];

export default function ExchangePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          Cryptographic Zero-Knowledge IP Fractionalization
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-400 to-emerald-400">
          AniExchange ZK Ledger
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base">
          Fractionalize, trade, and invest in upcoming community anime franchises.
          Earn programmatic streaming royalties and global merchandise revenue backed by ZK-SNARK ownership proofs.
        </p>
      </div>

      {/* Market Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-medium">Total IP Market Cap</div>
          <div className="text-2xl font-bold font-mono text-cyan-400">₹18,450,000 INR</div>
          <div className="text-[11px] text-emerald-400">+24.8% 30-day volume</div>
        </div>
        <div className="p-5 rounded-xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-medium">Fractionalized Franchises</div>
          <div className="text-2xl font-bold font-mono text-purple-400">42 Mangas & Anime</div>
          <div className="text-[11px] text-slate-400">Average investor yield: 18.2% APY</div>
        </div>
        <div className="p-5 rounded-xl bg-white/5 border border-white/10 space-y-1">
          <div className="text-xs text-slate-400 font-medium">ZK Proofs Verified</div>
          <div className="text-2xl font-bold font-mono text-emerald-400">12,490 Verified</div>
          <div className="text-[11px] text-emerald-300">100% On-Chain Ledger Integrity</div>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-200">Active IP Offerings</h2>
          <span className="text-xs text-slate-400 font-mono">Real-Time Micro-Royalty Stream</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockListings.map((item) => (
            <ZkExchangeCard
              key={item.exchange.id}
              exchange={item.exchange}
              projectTitle={item.title}
              projectGenre={item.genre}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
