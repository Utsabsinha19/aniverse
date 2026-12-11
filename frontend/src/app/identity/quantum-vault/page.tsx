import React from "react";
import { Metadata } from "next";
import { MultiCosmosVaultCard } from "@/components/features/identity/MultiCosmosVaultCard";
import { V24SubsystemNav } from "@/components/features/v24/V24SubsystemNav";

export const metadata: Metadata = {
  title: "AniIdentity Quantum Vault | Post-Quantum Lattice ZK Shield",
  description:
    "Post-quantum lattice zero-knowledge identity vaults securing multi-dimensional fan persona signatures with anti-probing neural shields.",
};

export default function IdentityQuantumVaultPage() {
  return (
    <div className="min-h-screen bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <V24SubsystemNav />

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            AniIdentity <span className="text-purple-400">Multi-Cosmos Quantum Vault</span>
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            AniVerse V24 Zero-Knowledge Persona Anchor — Post-quantum lattice encryption, BCI brainwave hashing & anti-probing neural resonance.
          </p>
        </div>

        <MultiCosmosVaultCard />
      </div>
    </div>
  );
}
