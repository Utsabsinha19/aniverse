import React from "react";
import { Metadata } from "next";
import { TelepathyCanvasProvider } from "@/components/features/telepathy/TelepathyCanvasProvider";
import { QuantumAssetMeshProvider } from "@/components/features/quantum-mesh/QuantumAssetMeshProvider";

export const metadata: Metadata = {
  title: "AniTelepathy Bio-Loop | Omnipresent Synthetic Telepathy",
  description:
    "Direct EEG/fNIRS thought intent decoding and zero-touch thought-to-visual prompt co-creation canvas.",
};

export default function TelepathyPage() {
  return (
    <div className="min-h-screen bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Synthetic <span className="text-teal-400">Telepathy Bio-Loop</span> & Quantum Mesh
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Real-time brainwave decoding, zero-touch thought co-creation, and sub-1ms quantum 3D asset mesh.
          </p>
        </div>

        <TelepathyCanvasProvider />

        <QuantumAssetMeshProvider />
      </div>
    </div>
  );
}
