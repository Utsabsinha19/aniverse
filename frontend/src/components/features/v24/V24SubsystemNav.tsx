"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const V24_MODULES = [
  {
    href: "/spatial/consciousness",
    label: "Mind Grid",
    icon: "🧠",
    badge: "512D Sync",
    badgeColor: "text-cyan-400 border-cyan-500/30 bg-cyan-950/30",
  },
  {
    href: "/spatial/matter-synth",
    label: "Matter Synth",
    icon: "⚛️",
    badge: "WebGPU Haptics",
    badgeColor: "text-pink-400 border-pink-500/30 bg-pink-950/30",
  },
  {
    href: "/franchise",
    label: "Sovereign Franchises",
    icon: "🏛️",
    badge: "Auto Yield",
    badgeColor: "text-emerald-400 border-emerald-500/30 bg-emerald-950/30",
  },
  {
    href: "/identity/quantum-vault",
    label: "Quantum Vault",
    icon: "🔐",
    badge: "ZK Lattice",
    badgeColor: "text-purple-400 border-purple-500/30 bg-purple-950/30",
  },
  {
    href: "/security/omnipresent-shield",
    label: "Omnipresent Shield",
    icon: "🛡️",
    badge: "5-Tier Breaker",
    badgeColor: "text-rose-400 border-rose-500/30 bg-rose-950/30",
  },
];

export const V24SubsystemNav: React.FC = () => {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl border border-gray-800 bg-gray-950/80 backdrop-blur-xl mb-6">
      <div className="px-3 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-gray-400 border-r border-gray-800 hidden sm:block">
        AniVerse V24 Suite
      </div>
      <div className="flex flex-wrap items-center gap-1.5 flex-1">
        {V24_MODULES.map((mod) => {
          const isActive = pathname === mod.href;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? "bg-gray-800/90 text-white shadow-md border border-gray-700"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-900/50"
              }`}
            >
              <span>{mod.icon}</span>
              <span>{mod.label}</span>
              <span
                className={`hidden md:inline-block text-[9px] font-mono px-1.5 py-0.5 rounded-full border ${mod.badgeColor}`}
              >
                {mod.badge}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
