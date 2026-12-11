import React from "react";
import { Metadata } from "next";
import { ZkVaultDashboard } from "@/components/features/vaults/ZkVaultDashboard";
import { QuantumSecurityConsole } from "@/components/features/security/QuantumSecurityConsole";

export const metadata: Metadata = {
  title: "AniVault ZK-IP | Decentralized Intellectual Property Royalty Vaults",
  description:
    "Zero-Knowledge smart royalty vaults executing instant, automated fractional royalty payouts to manga creators, voice dubbers, and GPU compute nodes.",
};

export default function VaultsPage() {
  return (
    <div className="min-h-screen bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Decentralized <span className="text-pink-400">ZK-IP Vaults</span> & Security Shield
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            AniVerse V22 cryptographic zero-knowledge smart vaults and post-quantum intrusion guard console.
          </p>
        </div>

        <ZkVaultDashboard
          projectId="proj-cyber-samurai-v22"
          vaultAddress="0xzk_7b4fa89102c4_f89a"
          initialBalance={48500.0}
        />

        <QuantumSecurityConsole />
      </div>
    </div>
  );
}
