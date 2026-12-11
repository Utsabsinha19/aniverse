import React from "react";
import { Metadata } from "next";
import { XrBridgeCanvas } from "@/components/features/xr/XrBridgeCanvas";
import { QuantumNeuralCanvas } from "@/components/features/quantum/QuantumNeuralCanvas";
import { HapticFeedbackCanvas } from "@/components/features/haptics/HapticFeedbackCanvas";

export const metadata: Metadata = {
  title: "AniBridgeXR Universal | Cross-Reality Holodeck Bridge",
  description:
    "Open WebXR streaming protocol enabling seamless real-time spatial avatar and asset migration across Apple VisionOS, VRChat, Meta Horizon, and Unreal Engine 5.",
};

export default function XrBridgePage() {
  return (
    <div className="min-h-screen bg-gray-950 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Universal <span className="text-indigo-400">XR Bridge</span> & Neural Matrix
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Cross-Reality Holodeck handshake, quantum neural character synchronization, and bio-haptic feedback.
          </p>
        </div>

        <XrBridgeCanvas />

        <QuantumNeuralCanvas
          characterId="char-asuka-quantum"
          characterName="Aoi (Cyber-Neuromorphic Sentience)"
          initialCoherence={0.9999}
        />

        <HapticFeedbackCanvas />
      </div>
    </div>
  );
}
