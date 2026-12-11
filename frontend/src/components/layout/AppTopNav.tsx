"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/core/clients/auth-context";
import ThemeToggle from "@/components/ui/ThemeToggle";
import NotificationBell from "@/components/features/watchlist/NotificationBell";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import CommandPalette from "@/components/search/CommandPalette";
import { useTranslations } from "@/i18n/I18nProvider";
import type { Genre } from "@/types/anime";

/** Primary nav — always visible in the top bar */
const PRIMARY_NAV = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/trending", label: "Trending" },
  { href: "/novels", label: "Novels" },
  { href: "/community", label: "Community" },
  { href: "/pricing", label: "Pricing" },
];

/** V24/V25 Subsystems — shown in a scrollable sub-strip */
const V24_NAV = [
  { href: "/docs", label: "API Docs", icon: "📘" },
  { href: "/status", label: "System Status", icon: "🟢" },
  { href: "/app/settings", label: "Settings", icon: "⚙️" },
  { href: "/seasonal", label: "Seasonal", icon: "🗓️" },
  { href: "/novels", label: "Web Novels", icon: "📖" },
  { href: "/spatial/consciousness", label: "Mind Grid", icon: "🧠" },
  { href: "/spatial/matter-synth", label: "Matter Synth", icon: "⚛️" },
  { href: "/franchise", label: "Franchises", icon: "🏛️" },
  { href: "/identity/quantum-vault", label: "Quantum Vault", icon: "🔐" },
  { href: "/security/omnipresent-shield", label: "Omnipresent Shield", icon: "🛡️" },
  { href: "/telepathy", label: "Telepathy", icon: "📡" },
  { href: "/republic", label: "Creator Republic", icon: "🎬" },
  { href: "/spatial/bridge", label: "XR Bridge", icon: "🌐" },
  { href: "/multiverse", label: "Multiverse", icon: "🌌" },
  { href: "/sovereign-coop", label: "Sovereign Co-Op", icon: "⚡" },
  { href: "/sentience", label: "Sentience AI", icon: "🤖" },
  { href: "/exchange", label: "IP Exchange", icon: "💱" },
  { href: "/spatial/holodeck", label: "Holodeck 4K", icon: "🎭" },
  { href: "/dao", label: "DAO", icon: "🏛" },
  { href: "/creator-coop", label: "Creator Co-Op", icon: "🤝" },
  { href: "/vtuber", label: "VTuber", icon: "🎤" },
  { href: "/guilds", label: "Guilds", icon: "⚔️" },
  { href: "/spatial", label: "Spatial AR", icon: "🥽" },
  { href: "/studio", label: "Manga Studio", icon: "✏️" },
];

/** All nav for mobile drawer */
const ALL_NAV = [...PRIMARY_NAV, ...V24_NAV];

export default function AppTopNav({ genres = [] }: { genres?: Genre[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, signOut } = useAuth();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useTranslations();
  const stripRef = useRef<HTMLDivElement>(null);

  // Ctrl+K / Cmd+K → open command palette
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
      if (e.key === "Escape") setMobileMenuOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  function handleRandom() {
    router.push(`/random?t=${Date.now()}`);
  }

  function isActive(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  // Scroll active V24 item into view on mount/route change
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const activeEl = strip.querySelector<HTMLElement>("[data-active='true']");
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [pathname]);

  return (
    <>
      {/* ─────────────────────────────────────────────────────────
          TOP BAR  — Logo / Primary Nav / Search / Auth
      ───────────────────────────────────────────────────────── */}
      <header className="safe-top sticky top-0 z-40 border-b border-line bg-void/95 backdrop-blur-md">
        {/* Main row */}
        <div className="container-page flex h-16 items-center justify-between gap-4">
          {/* ── Logo ── */}
          <Link href="/" className="group flex flex-col justify-center shrink-0">
            <div className="flex items-center gap-1.5 font-display text-2xl tracking-wide text-ink transition-transform group-hover:scale-[1.02]">
              <span className="text-white font-black">ANI</span>
              <span className="text-pink font-black">VERSE</span>
              <span className="text-pink text-xs animate-pulse">✦</span>
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-ink-faint -mt-1">
              アニメの宇宙
            </span>
          </Link>

          {/* ── Primary Nav (desktop only) ── */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {PRIMARY_NAV.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-3.5 py-1.5 rounded-md text-sm font-semibold transition-all duration-150 ${
                  isActive(link.href)
                    ? "text-pink bg-pink/10"
                    : "text-ink-dim hover:text-ink hover:bg-white/5"
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-pink shadow-pink-glow" />
                )}
              </Link>
            ))}
          </nav>

          {/* ── Search Bar ── */}
          <div className="flex-1 max-w-sm hidden md:block">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex w-full items-center justify-between rounded-full border border-line bg-panel/70 px-4 py-2 text-xs text-ink-faint backdrop-blur-sm transition-all hover:border-pink/40 hover:bg-panel2 hover:text-ink-dim shadow-sm"
            >
              <div className="flex items-center gap-2.5">
                <svg className="h-4 w-4 text-pink" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <span>Search anime, character, studio...</span>
              </div>
              <kbd className="flex items-center gap-0.5 rounded border border-line bg-panel2 px-2 py-0.5 font-mono text-[10px] text-ink-dim">
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* ── Right Controls ── */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile search */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search"
              className="flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-line bg-panel text-ink hover:text-pink"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>

            {/* Random */}
            <button
              type="button"
              onClick={handleRandom}
              title="Random Anime"
              className="hidden xl:flex items-center gap-1.5 rounded-full border border-line bg-panel px-3 py-1.5 text-xs text-ink-dim hover:text-cyan hover:border-cyan/40 transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M4 4l5 5M4 20l4.5-4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Random</span>
            </button>

            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            <ThemeToggle />

            {/* Auth */}
            {loading ? (
              <div className="h-9 w-20 skeleton rounded-full" />
            ) : user ? (
              <div className="flex items-center gap-2">
                <NotificationBell />
                <Link
                  href="/app/profile"
                  className="flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs text-ink hover:border-pink/40 transition-colors"
                >
                  <span className="h-2 w-2 rounded-full bg-pink" />
                  <span className="font-semibold max-w-[80px] truncate">{profile?.display_name || "Account"}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="text-xs text-ink-faint hover:text-pink transition-colors hidden md:block"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="btn-ghost text-xs px-3 py-1.5">
                  Sign in
                </Link>
                <Link href="/register" className="btn-primary text-xs px-4 py-1.5 hidden sm:inline-flex">
                  Join Free
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-md border border-line bg-panel hover:bg-panel2 transition-colors"
            >
              <span
                className={`block h-0.5 w-5 rounded-full bg-ink transition-all duration-300 ${
                  mobileMenuOpen ? "translate-y-2 rotate-45" : ""
                }`}
              />
              <span
                className={`block h-0.5 w-5 rounded-full bg-ink transition-all duration-300 ${
                  mobileMenuOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`block h-0.5 w-5 rounded-full bg-ink transition-all duration-300 ${
                  mobileMenuOpen ? "-translate-y-2 -rotate-45" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────
            V24 SUBSYSTEM STRIP — horizontally scrollable, desktop
        ───────────────────────────────────────────────────────── */}
        <div className="relative border-t border-line/50 bg-void/80">
          {/* Left fade overlay */}
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 z-10 bg-gradient-to-r from-void to-transparent hidden lg:block" />
          {/* Right fade overlay */}
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 z-10 bg-gradient-to-l from-void to-transparent hidden lg:block" />

          <div
            ref={stripRef}
            className="flex items-center gap-0.5 overflow-x-auto scrollbar-none px-4 h-9"
            style={{ scrollbarWidth: "none" }}
          >
            {/* V24 label badge */}
            <span className="shrink-0 mr-2 rounded-sm bg-pink/15 border border-pink/30 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-pink">
              V24
            </span>

            {V24_NAV.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-active={active}
                  className={`relative shrink-0 flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-all duration-150 ${
                    active
                      ? "text-pink bg-pink/10 border border-pink/20"
                      : "text-ink-dim hover:text-ink hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <span className="text-[11px] leading-none">{link.icon}</span>
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 left-2 right-2 h-px rounded-full bg-pink/60" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────────────────
          MOBILE DRAWER MENU
      ───────────────────────────────────────────────────────── */}
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        className={`fixed top-0 left-0 z-50 h-dvh w-[min(85vw,20rem)] bg-void border-r border-line flex flex-col safe-top safe-bottom transition-transform duration-300 ease-out lg:hidden ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Mobile navigation"
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-line shrink-0">
          <Link href="/" className="flex items-center gap-1.5 font-display text-xl tracking-wide" onClick={() => setMobileMenuOpen(false)}>
            <span className="text-white font-black">ANI</span>
            <span className="text-pink font-black">VERSE</span>
            <span className="text-pink text-xs animate-pulse">✦</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="h-8 w-8 flex items-center justify-center rounded-md border border-line text-ink-faint hover:text-ink hover:bg-panel2"
            aria-label="Close menu"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Drawer links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3" aria-label="All navigation links">
          {/* Primary section */}
          <p className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-ink-faint">
            Main
          </p>
          {PRIMARY_NAV.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all mb-0.5 ${
                isActive(link.href)
                  ? "bg-pink/10 text-pink border-l-2 border-pink"
                  : "text-ink-dim hover:bg-white/5 hover:text-ink border-l-2 border-transparent"
              }`}
            >
              {link.label}
            </Link>
          ))}

          <div className="my-3 border-t border-line/50" />

          {/* V24 section */}
          <p className="px-2 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-ink-faint flex items-center gap-1.5">
            <span className="rounded-sm bg-pink/15 border border-pink/30 px-1 py-0.5 font-mono text-[9px] text-pink">V24</span>
            Subsystems
          </p>
          {V24_NAV.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all mb-0.5 ${
                isActive(link.href)
                  ? "bg-pink/10 text-pink border-l-2 border-pink"
                  : "text-ink-dim hover:bg-white/5 hover:text-ink border-l-2 border-transparent"
              }`}
            >
              <span className="text-base w-5 text-center">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Drawer footer */}
        <div className="border-t border-line px-4 py-3 shrink-0 flex items-center gap-2">
          {!user ? (
            <>
              <Link href="/login" className="btn-ghost text-xs flex-1 text-center py-2" onClick={() => setMobileMenuOpen(false)}>
                Sign in
              </Link>
              <Link href="/register" className="btn-primary text-xs flex-1 text-center py-2" onClick={() => setMobileMenuOpen(false)}>
                Join Free
              </Link>
            </>
          ) : (
            <button
              type="button"
              onClick={() => { signOut(); setMobileMenuOpen(false); }}
              className="w-full rounded-lg border border-line py-2 text-xs text-ink-faint hover:text-pink hover:border-pink/40 transition-colors"
            >
              Sign out
            </button>
          )}
        </div>
      </aside>

      {/* Global Command Palette */}
      <CommandPalette isOpen={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
