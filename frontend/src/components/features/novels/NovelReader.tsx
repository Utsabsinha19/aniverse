"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Novel, NovelChapter } from "@/core/clients/novels";

interface NovelReaderProps {
  novel: Novel;
  chapter: NovelChapter;
  allChapters: NovelChapter[];
}

type ReaderTheme = "obsidian" | "sepia" | "amoled" | "cyberpunk";
type ReaderFont = "serif" | "sans" | "mono";
type ReadingWidth = "narrow" | "standard" | "wide";
type LineHeight = "compact" | "normal" | "spacious";

export default function NovelReader({ novel, chapter, allChapters }: NovelReaderProps) {
  const router = useRouter();
  const [theme, setTheme] = useState<ReaderTheme>("obsidian");
  const [fontFamily, setFontFamily] = useState<ReaderFont>("serif");
  const [fontSize, setFontSize] = useState<number>(18);
  const [readingWidth, setReadingWidth] = useState<ReadingWidth>("standard");
  const [lineHeight, setLineHeight] = useState<LineHeight>("normal");
  const [autoScroll, setAutoScroll] = useState<boolean>(false);
  const [scrollSpeed, setScrollSpeed] = useState<number>(1);
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showToc, setShowToc] = useState<boolean>(false);
  const [zenMode, setZenMode] = useState<boolean>(false);

  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Track scroll reading progress
  useEffect(() => {
    function handleScroll() {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const current = (window.scrollY / totalHeight) * 100;
        setReadingProgress(Math.min(100, Math.max(0, current)));
      }
    }
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Auto-scroll loop
  useEffect(() => {
    if (!autoScroll) return;
    const interval = setInterval(() => {
      window.scrollBy({ top: scrollSpeed, behavior: "smooth" });
    }, 40);
    return () => clearInterval(interval);
  }, [autoScroll, scrollSpeed]);

  // Handle SpeechSynthesis audio narration
  const handleToggleAudio = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(chapter.content);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    synthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  // Clean up TTS when unmounting or switching chapters
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [chapter.id]);

  // Determine previous and next chapter numbers
  const currentIndex = allChapters.findIndex((c) => c.chapter_number === chapter.chapter_number);
  const prevChapter = currentIndex > 0 ? allChapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < allChapters.length - 1 ? allChapters[currentIndex + 1] : null;

  // Keyboard navigation (ArrowLeft = prev, ArrowRight = next, Escape = close drawer)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === "Escape") {
        setShowSettings(false);
        setShowToc(false);
        setZenMode(false);
      } else if (e.key === "ArrowLeft" && prevChapter) {
        router.push(`/novels/${novel.slug}/read?chapter=${prevChapter.chapter_number}`);
      } else if (e.key === "ArrowRight" && nextChapter) {
        router.push(`/novels/${novel.slug}/read?chapter=${nextChapter.chapter_number}`);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [chapter.chapter_number, allChapters, nextChapter, novel.slug, prevChapter, router]);

  // Estimated reading time
  const words = chapter.word_count || chapter.content.split(/\s+/).length || 300;
  const readTimeMin = Math.max(1, Math.ceil(words / 200));

  // Theme styling definitions
  const themeStyles = {
    obsidian: {
      bg: "bg-[#0b0d13]",
      headerBg: "bg-[#0b0d13]/90 border-white/10",
      cardBg: "bg-zinc-900/80 border-white/10",
      text: "text-zinc-200",
      textMuted: "text-zinc-400",
      accent: "text-cyan-400",
      accentBg: "bg-cyan-500/20 text-cyan-300 border-cyan-500/50",
    },
    sepia: {
      bg: "bg-[#fbf0d9]",
      headerBg: "bg-[#f3e5c8]/95 border-[#dfcfb0]",
      cardBg: "bg-[#f3e5c8] border-[#dfcfb0]",
      text: "text-[#3d2e1e]",
      textMuted: "text-[#7a654e]",
      accent: "text-[#b25e14]",
      accentBg: "bg-[#b25e14]/15 text-[#b25e14] border-[#b25e14]/40",
    },
    amoled: {
      bg: "bg-black",
      headerBg: "bg-black/95 border-zinc-800",
      cardBg: "bg-zinc-950 border-zinc-800",
      text: "text-zinc-100",
      textMuted: "text-zinc-500",
      accent: "text-cyan-400",
      accentBg: "bg-cyan-500/20 text-cyan-300 border-cyan-500/50",
    },
    cyberpunk: {
      bg: "bg-[#050816]",
      headerBg: "bg-[#0a102b]/95 border-cyan-500/30",
      cardBg: "bg-[#0a102b]/90 border-cyan-500/30",
      text: "text-cyan-100",
      textMuted: "text-cyan-300/60",
      accent: "text-cyan-300",
      accentBg: "bg-cyan-500/20 text-cyan-300 border-cyan-500/50",
    },
  }[theme];

  const fontStyle = {
    serif: "font-serif",
    sans: "font-sans",
    mono: "font-mono",
  }[fontFamily];

  const widthStyle = {
    narrow: "max-w-2xl",
    standard: "max-w-3xl",
    wide: "max-w-4xl",
  }[readingWidth];

  const lineHeightStyle = {
    compact: "1.6",
    normal: "1.85",
    spacious: "2.1",
  }[lineHeight];

  const containerClass = zenMode
    ? `fixed inset-0 z-50 overflow-y-auto transition-colors duration-300 ${themeStyles.bg}`
    : `min-h-screen transition-colors duration-300 ${themeStyles.bg}`;

  return (
    <div className={containerClass}>
      {/* Top Floating Progress Bar */}
      <div className="fixed left-0 top-0 z-50 h-1 w-full bg-black/20 backdrop-blur-sm">
        <div
          className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Sticky Reader Header Controls */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-xl ${themeStyles.headerBg}`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 gap-2">
          {/* Back & Novel Identification */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href={`/novels/${novel.slug}`}
              className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white shrink-0"
              title="Return to Novel Details"
            >
              ← Back
            </Link>

            <div className="min-w-0 hidden md:block">
              <h1 className="line-clamp-1 text-sm font-bold text-white">{novel.title}</h1>
              <p className={`text-xs ${themeStyles.textMuted} truncate`}>
                Ch. {chapter.chapter_number} of {allChapters.length} • {chapter.title}
              </p>
            </div>
          </div>

          {/* Quick Chapter Selector Dropdown */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="relative">
              <select
                value={chapter.chapter_number}
                onChange={(e) =>
                  router.push(`/novels/${novel.slug}/read?chapter=${e.target.value}`)
                }
                className="appearance-none rounded-lg border border-white/15 bg-black/50 py-1.5 pl-3 pr-8 text-xs font-medium text-white shadow-sm hover:border-cyan-500/50 focus:border-cyan-400 focus:outline-none transition-all cursor-pointer max-w-[150px] sm:max-w-[220px] truncate"
                title="Jump to Chapter"
              >
                {allChapters.map((c) => (
                  <option key={c.id} value={c.chapter_number} className="bg-zinc-950 text-white">
                    Ch. {c.chapter_number}: {c.title.replace(/^Chapter\s+\d+:\s*/i, "")}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-zinc-400 text-[10px]">
                ▼
              </div>
            </div>

            {/* Table of Contents Drawer Trigger */}
            <button
              onClick={() => setShowToc((prev) => !prev)}
              className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-white/10 hover:text-white transition-all hidden sm:inline-flex items-center gap-1"
              title="Full Table of Contents"
            >
              <span>📑</span>
              <span className="hidden lg:inline">Chapters</span>
            </button>

            {/* Audio Narrator TTS Button */}
            <button
              onClick={handleToggleAudio}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-all ${
                isSpeaking
                  ? "border-cyan-500 bg-cyan-500/20 text-cyan-300 animate-pulse"
                  : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
              title="Text to Speech Audio"
            >
              <span>{isSpeaking ? "⏹ Stop" : "🔊 Audio"}</span>
            </button>

            {/* Auto-Scroll Toggle */}
            <button
              onClick={() => setAutoScroll((prev) => !prev)}
              className={`rounded-lg border px-2.5 sm:px-3 py-1.5 text-xs font-semibold transition-all hidden sm:inline-block ${
                autoScroll
                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                  : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
              title="Toggle Auto-Scroll"
            >
              {autoScroll ? `${scrollSpeed}x Scroll` : "Auto-Scroll"}
            </button>

            {/* Zen Fullscreen Focus Toggle */}
            <button
              onClick={() => setZenMode((prev) => !prev)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-all ${
                zenMode
                  ? "border-purple-500 bg-purple-500/20 text-purple-300"
                  : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
              title={zenMode ? "Exit Zen Mode (Esc)" : "Enter Distraction-Free Zen Mode"}
            >
              {zenMode ? "✕ Exit Zen" : "🔲 Zen"}
            </button>

            {/* Reader Settings Drawer Trigger */}
            <button
              onClick={() => setShowSettings((prev) => !prev)}
              className={`rounded-lg border p-1.5 sm:p-2 text-xs transition-all ${
                showSettings
                  ? "border-cyan-500 bg-cyan-500/20 text-cyan-300"
                  : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
              }`}
              title="Reader Customization Settings"
            >
              ⚙
            </button>
          </div>
        </div>

        {/* Reader Customization Panel Drawer */}
        {showSettings && (
          <div className="border-t border-white/10 bg-zinc-950/98 p-4 shadow-2xl backdrop-blur-2xl animate-in fade-in duration-150">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 text-xs">
              {/* Theme Picker */}
              <div className="flex items-center gap-2">
                <span className="font-semibold text-zinc-400">Theme:</span>
                {(["obsidian", "sepia", "amoled", "cyberpunk"] as ReaderTheme[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`rounded-md px-2.5 py-1 capitalize font-medium transition-all ${
                      theme === t
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
                        : "bg-white/5 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* Font Family */}
              <div className="flex items-center gap-2">
                <span className="font-semibold text-zinc-400">Font:</span>
                {(["serif", "sans", "mono"] as ReaderFont[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFontFamily(f)}
                    className={`rounded-md px-2.5 py-1 uppercase font-medium transition-all ${
                      fontFamily === f
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
                        : "bg-white/5 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {/* Font Size Adjusters */}
              <div className="flex items-center gap-2">
                <span className="font-semibold text-zinc-400">Size:</span>
                <button
                  onClick={() => setFontSize((s) => Math.max(14, s - 2))}
                  className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300 hover:text-white"
                >
                  A-
                </button>
                <span className="w-8 text-center font-bold text-white">{fontSize}px</span>
                <button
                  onClick={() => setFontSize((s) => Math.min(32, s + 2))}
                  className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300 hover:text-white"
                >
                  A+
                </button>
              </div>

              {/* Reading Width */}
              <div className="flex items-center gap-2">
                <span className="font-semibold text-zinc-400">Width:</span>
                {(["narrow", "standard", "wide"] as ReadingWidth[]).map((w) => (
                  <button
                    key={w}
                    onClick={() => setReadingWidth(w)}
                    className={`rounded-md px-2 py-1 capitalize ${
                      readingWidth === w
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
                        : "bg-white/5 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>

              {/* Line Spacing */}
              <div className="flex items-center gap-2">
                <span className="font-semibold text-zinc-400">Spacing:</span>
                {(["compact", "normal", "spacious"] as LineHeight[]).map((lh) => (
                  <button
                    key={lh}
                    onClick={() => setLineHeight(lh)}
                    className={`rounded-md px-2 py-1 capitalize ${
                      lineHeight === lh
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
                        : "bg-white/5 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {lh}
                  </button>
                ))}
              </div>

              {/* Scroll Speed Adjuster */}
              <div className="flex items-center gap-2">
                <span className="font-semibold text-zinc-400">Scroll:</span>
                {[1, 2, 3].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => setScrollSpeed(speed)}
                    className={`rounded-md px-2 py-1 ${
                      scrollSpeed === speed
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                        : "bg-white/5 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Table of Contents Drawer Modal */}
        {showToc && (
          <div className="border-t border-white/10 bg-zinc-950/98 p-5 shadow-2xl backdrop-blur-2xl animate-in fade-in duration-150">
            <div className="mx-auto max-w-4xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>📖</span> Table of Contents ({allChapters.length} Chapters)
                </h3>
                <button
                  onClick={() => setShowToc(false)}
                  className="text-xs text-zinc-400 hover:text-white font-mono"
                >
                  ✕ Close
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {allChapters.map((c) => {
                  const isCurrent = c.chapter_number === chapter.chapter_number;
                  return (
                    <button
                      key={c.id}
                      onClick={() => {
                        setShowToc(false);
                        router.push(`/novels/${novel.slug}/read?chapter=${c.chapter_number}`);
                      }}
                      className={`text-left p-2.5 rounded-xl border text-xs transition-all ${
                        isCurrent
                          ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-300 shadow-cyan-glow"
                          : "border-white/5 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <div className="font-bold truncate">
                        Ch. {c.chapter_number}: {c.title.replace(/^Chapter\s+\d+:\s*/i, "")}
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">
                        {c.word_count || 300} words • ~{Math.max(1, Math.ceil((c.word_count || 300) / 200))}m
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Chapter Reading Canvas */}
      <main className={`mx-auto ${widthStyle} px-6 py-12`}>
        {/* Chapter Header Banner */}
        <header className="mb-10 border-b border-white/10 pb-6 text-center">
          <div className="inline-flex items-center gap-2">
            <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-400 border border-cyan-500/20">
              {novel.license_type.replace(/_/g, " ")}
            </span>
            <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs font-medium text-zinc-400 border border-white/10">
              ~{readTimeMin} min read
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-black text-white md:text-3xl lg:text-4xl tracking-tight">
            {chapter.title}
          </h2>

          <p className="mt-2 text-xs text-zinc-400">
            {novel.title} • By <span className="text-zinc-200">{novel.author}</span> • {words} words
          </p>
        </header>

        {/* Narrative Paragraphs */}
        <article
          className={`space-y-6 leading-relaxed transition-all duration-200 ${fontStyle} ${themeStyles.text}`}
          style={{ fontSize: `${fontSize}px`, lineHeight: lineHeightStyle }}
        >
          {chapter.content.split("\n\n").map((para, idx) => (
            <p key={idx} className="indent-4 md:indent-8">
              {para}
            </p>
          ))}
        </article>

        {/* Chapter Navigation Controls */}
        <footer className="mt-16 flex flex-col gap-6 border-t border-white/10 pt-8">
          <div className="flex items-center justify-between gap-4">
            {prevChapter ? (
              <button
                onClick={() =>
                  router.push(`/novels/${novel.slug}/read?chapter=${prevChapter.chapter_number}`)
                }
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                ← Prev Chapter
              </button>
            ) : (
              <span className="text-xs text-zinc-600">Beginning of novel</span>
            )}

            <div className="text-center">
              <span className="text-xs font-medium text-zinc-400 block">
                Ch. {chapter.chapter_number} of {allChapters.length}
              </span>
              <span className="text-[10px] text-zinc-500">
                Use ← / → keys to navigate
              </span>
            </div>

            {nextChapter ? (
              <button
                onClick={() =>
                  router.push(`/novels/${novel.slug}/read?chapter=${nextChapter.chapter_number}`)
                }
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 transition-all hover:brightness-110"
              >
                <span>Next Chapter ({nextChapter.chapter_number})</span>
                <span>→</span>
              </button>
            ) : (
              <Link
                href={`/novels/${novel.slug}`}
                className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs font-bold text-cyan-300 transition-colors hover:bg-cyan-500/20"
              >
                Finish Novel ✓
              </Link>
            )}
          </div>

          {/* Quick Jump Bar across all chapters */}
          <div className="rounded-2xl border border-white/5 bg-black/40 p-4 mt-2">
            <span className="text-xs font-semibold text-zinc-400 block mb-2.5 uppercase tracking-wider">
              Jump to Chapter:
            </span>
            <div className="flex flex-wrap gap-2">
              {allChapters.map((c) => (
                <button
                  key={c.id}
                  onClick={() =>
                    router.push(`/novels/${novel.slug}/read?chapter=${c.chapter_number}`)
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                    c.chapter_number === chapter.chapter_number
                      ? "bg-cyan-500 text-black font-bold shadow-cyan-glow"
                      : "bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  Ch. {c.chapter_number}
                </button>
              ))}
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
