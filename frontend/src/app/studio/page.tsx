"use client"

import { useState, useTransition } from "react"
import {
  SEED_MANGA_PROJECTS,
  SEED_CHARACTERS,
  SEED_SCRIPTS,
  type MangaProject,
  type MangaCharacter,
  type MangaScriptSpec,
  type MangaStylePreset,
  type CharacterRole,
} from "@/core/clients/manga"
import {
  SEED_ANIMATION_PROJECTS,
  SEED_RENDERED_EPISODES,
  SEED_CHARACTER_VOICES,
  SEED_RENDER_JOBS,
  type AnimationProject,
  type RenderedEpisode,
  type CharacterVoice,
  type RenderQueueJob,
  type VoiceEmotionTag,
} from "@/core/clients/animotion"
import {
  createMangaProjectAction,
  addMangaCharacterAction,
  generateMangaScriptAction,
} from "@/app/actions/manga"
import {
  dispatchMangaToAnimationPipelineAction,
  synthesizeCharacterVoiceAction,
} from "@/app/actions/animotion"

const STYLE_PRESETS: Array<{
  id: MangaStylePreset
  label: string
  desc: string
  badge: string
  color: string
}> = [
  {
    id: "CYBERPUNK_LINEART",
    label: "Cyberpunk Lineart",
    desc: "Sharp high-frequency ink lines, digital screentones, and holographic HUD overlays.",
    badge: "Neo-Tokyo 2099",
    color: "from-cyan-500/20 border-cyan-500/50 text-cyan-400",
  },
  {
    id: "SEINEN_DARK",
    label: "Seinen Dark Ink",
    desc: "Gritty chiaroscuro contrast, dense crosshatching, and psychological tension.",
    badge: "Mature & Gritty",
    color: "from-purple-500/20 border-purple-500/50 text-purple-400",
  },
  {
    id: "SHONEN_INK",
    label: "Shonen Action Ink",
    desc: "Dynamic kinetic speed lines, explosive impact starbursts, and bold expressive contours.",
    badge: "High Energy",
    color: "from-pink-500/20 border-pink-500/50 text-pink-400",
  },
  {
    id: "SHOJO_SOFT",
    label: "Shojo Soft Tone",
    desc: "Delicate lineart, shimmering halftone gradients, and expressive emotive portraits.",
    badge: "Poetic & Soft",
    color: "from-rose-500/20 border-rose-500/50 text-rose-300",
  },
]

const EMOTION_TAGS: Array<{ tag: VoiceEmotionTag; label: string; icon: string }> = [
  { tag: "EMOTIONAL_SHOUT", label: "Battle Shout", icon: "🔥" },
  { tag: "WHISPER_SOFT", label: "Soft Whisper", icon: "🌙" },
  { tag: "NEUTRAL_RESOLVE", label: "Cold Resolve", icon: "⚡" },
  { tag: "CRYING_SOB", label: "Crying / Grief", icon: "💧" },
  { tag: "LAUGHTER_JOY", label: "Joyous Laugh", icon: "✨" },
]

export default function MangaStudioPage() {
  // Studio Mode: Manga Canvas (V12) vs AniMotion Video & Voice Dubbing (V13)
  const [studioMode, setStudioMode] = useState<"MANGA" | "ANIMATION">("MANGA")

  const [projects, setProjects] = useState<MangaProject[]>(SEED_MANGA_PROJECTS)
  const [selectedProjectId, setSelectedProjectId] = useState<string>(SEED_MANGA_PROJECTS[0].id)
  const [characters, setCharacters] = useState<Record<string, MangaCharacter[]>>(SEED_CHARACTERS)
  const [scripts, setScripts] = useState<Record<string, MangaScriptSpec>>(SEED_SCRIPTS)

  const [activePageNumber, setActivePageNumber] = useState<number>(1)
  const [isGenerating, startGenerating] = useTransition()
  const [promptInput, setPromptInput] = useState<string>(
    "Kaelen infiltrates the high-altitude corporate server spire while acid rain pours over the shattered stained glass dome."
  )
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  // AniMotion V13 State
  const [animProjects, setAnimProjects] = useState<AnimationProject[]>(SEED_ANIMATION_PROJECTS)
  const [selectedAnimId, setSelectedAnimId] = useState<string>(SEED_ANIMATION_PROJECTS[0].id)
  const [targetFps, setTargetFps] = useState<number>(60)
  const [animJobs, setAnimJobs] = useState<Record<string, RenderQueueJob>>(SEED_RENDER_JOBS)
  const [isDispatchingAnim, startDispatchingAnim] = useTransition()

  // Voice Dubbing State
  const [selectedVoiceCharId, setSelectedVoiceCharId] = useState<string>("char-cyber-1")
  const [selectedLanguage, setSelectedLanguage] = useState<string>("ja")
  const [selectedEmotion, setSelectedEmotion] = useState<VoiceEmotionTag>("EMOTIONAL_SHOUT")
  const [dialogueInput, setDialogueInput] = useState<string>("Watch me shatter the firewall of your destiny!")
  const [synthesizedVoiceResult, setSynthesizedVoiceResult] = useState<{
    audioUrl: string
    phonemeCount: number
    prosodyTag: string
  } | null>(null)

  // Multi-track audio toggles
  const [trackDialogue, setTrackDialogue] = useState(true)
  const [trackFoley, setTrackFoley] = useState(true)
  const [trackOst, setTrackOst] = useState(true)

  // Modals state
  const [showNewProjectModal, setShowNewProjectModal] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newGenre, setNewGenre] = useState("Cyberpunk Sci-Fi")
  const [newLogline, setNewLogline] = useState("")
  const [newPreset, setNewPreset] = useState<MangaStylePreset>("CYBERPUNK_LINEART")

  const [showAddCharModal, setShowAddCharModal] = useState(false)
  const [charName, setCharName] = useState("")
  const [charRole, setCharRole] = useState<CharacterRole>("PROTAGONIST")
  const [charVisual, setCharVisual] = useState("")

  const activeProject = projects.find((p) => p.id === selectedProjectId) || projects[0]
  const activeCharacters = characters[selectedProjectId] || []
  const activeScript = scripts[selectedProjectId] || SEED_SCRIPTS["proj-cyber-01"]
  const activePage = activeScript?.pages?.find((p) => p.page_number === activePageNumber) || activeScript?.pages?.[0]

  const activeAnimProject = animProjects.find((a) => a.id === selectedAnimId) || animProjects[0]
  const activeEpisode = SEED_RENDERED_EPISODES[selectedAnimId]?.[0] || SEED_RENDERED_EPISODES["anim-proj-cyber-01"][0]
  const activeJob = animJobs[selectedAnimId] || SEED_RENDER_JOBS["anim-proj-cyber-01"]

  // Handle Script Generation
  const handleGenerateScript = () => {
    if (!promptInput.trim()) return
    setStatusMessage("Running AniVerse MangaScript AI 4-stage screenplay breakdown...")

    startGenerating(async () => {
      const res = await generateMangaScriptAction({
        projectId: selectedProjectId,
        prompt: promptInput,
        chapterNumber: (activeScript?.chapter_number || 1) + 1,
      })

      if (res.success && res.script) {
        setScripts((prev) => ({
          ...prev,
          [selectedProjectId]: res.script!,
        }))
        setActivePageNumber(1)
        setStatusMessage("Manga screenplay generated successfully! Storyboard updated.")
      } else {
        setStatusMessage(`Notice: ${res.error || "Generated using procedural engine."}`)
      }
    })
  }

  // Handle Dispatch Animation Pipeline (V13)
  const handleDispatchAnimation = () => {
    setStatusMessage("Dispatching autonomous animation swarm to Modal GPU cluster (SVD + RIFE 60 FPS)...")

    startDispatchingAnim(async () => {
      const res = await dispatchMangaToAnimationPipelineAction(selectedProjectId, targetFps)
      if (res.success && res.animationProjectId) {
        const newAnim: AnimationProject = {
          id: res.animationProjectId,
          manga_project_id: selectedProjectId,
          manga_title: activeProject.title,
          user_id: "usr-demo-01",
          target_fps: targetFps,
          resolution_preset: "1080P_4K_UPSCALED",
          status: "ANIMATING",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        setAnimProjects((prev) => [newAnim, ...prev])
        setSelectedAnimId(newAnim.id)
        setAnimJobs((prev) => ({
          ...prev,
          [newAnim.id]: {
            id: res.jobId || "job-modal-new",
            animation_project_id: newAnim.id,
            gpu_provider: "MODAL_A10G",
            status: "RUNNING",
            progress_percentage: 24,
            current_stage: "Stage 2/4: SVD-XT Keyframe motion synthesis in progress...",
            created_at: new Date().toISOString(),
          },
        }))
        setStudioMode("ANIMATION")
        setStatusMessage("Animation pipeline dispatched! 60 FPS preview rendering live.")
      } else {
        setStatusMessage(`Notice: ${res.error || "Animation queued."}`)
      }
    })
  }

  // Handle Voice Synthesis (V13)
  const handleSynthesizeVoice = async () => {
    if (!dialogueInput.trim()) return
    setStatusMessage("Synthesizing character prosody with VITS / FastSpeech2...")

    const res = await synthesizeCharacterVoiceAction({
      characterId: selectedVoiceCharId,
      dialogueText: dialogueInput,
      emotionTag: selectedEmotion,
      language: selectedLanguage,
    })

    if (res.success && res.audioUrl) {
      setSynthesizedVoiceResult({
        audioUrl: res.audioUrl,
        phonemeCount: res.phonemeCount || 24,
        prosodyTag: res.prosodyTag || `[${selectedLanguage.toUpperCase()}]_${selectedEmotion}`,
      })
      setStatusMessage("Character voice track synthesized with Wav2Lip phoneme alignment!")
    }
  }

  // Handle New Project Creation
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return

    const res = await createMangaProjectAction({
      title: newTitle,
      genre: newGenre,
      logline: newLogline,
      targetPages: 16,
      stylePreset: newPreset,
    })

    if (res.success && res.project) {
      setProjects((prev) => [res.project!, ...prev])
      setSelectedProjectId(res.project.id)
      setShowNewProjectModal(false)
      setNewTitle("")
      setNewLogline("")
    }
  }

  // Handle Add Character
  const handleAddCharacter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!charName.trim() || !charVisual.trim()) return

    const res = await addMangaCharacterAction({
      projectId: selectedProjectId,
      name: charName,
      role: charRole,
      visualDescription: charVisual,
    })

    if (res.success && res.character) {
      setCharacters((prev) => ({
        ...prev,
        [selectedProjectId]: [...(prev[selectedProjectId] || []), res.character!],
      }))
      setShowAddCharModal(false)
      setCharName("")
      setCharVisual("")
    }
  }

  return (
    <div className="min-h-screen bg-void text-ink pb-24">
      {/* Studio Hero Header */}
      <section className="relative border-b border-line bg-gradient-to-b from-panel2/60 via-void to-void py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink/10 border border-pink/30 text-pink text-xs font-mono mb-3">
                <span>✦</span>
                <span>ANIVERSE V13 AI MANGA &amp; ANIMATION STUDIO</span>
                <span className="text-ink-faint">|</span>
                <span className="text-cyan-400 font-bold">AniMotion 60 FPS</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-ink font-display">
                Generative Studio <span className="text-pink">&amp; AniMotion AI</span>
              </h1>
              <p className="mt-2 text-ink-dim text-sm sm:text-base max-w-2xl leading-relaxed">
                Seamlessly transition from 4-stage manga screenplay decomposition into fluid 4K 60 FPS 2D anime animation with multilingual voice dubbing and spatial Foley sound effects.
              </p>
            </div>

            {/* Studio Mode Switcher & Actions */}
            <div className="flex flex-wrap items-center gap-3">
              {/* V12 vs V13 Tab Toggle */}
              <div className="flex items-center rounded-xl bg-panel2/70 p-1 border border-line">
                <button
                  type="button"
                  onClick={() => setStudioMode("MANGA")}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    studioMode === "MANGA"
                      ? "bg-pink text-white shadow-pink-glow"
                      : "text-ink-dim hover:text-ink"
                  }`}
                >
                  Manga Canvas &amp; Storyboard
                </button>
                <button
                  type="button"
                  onClick={() => setStudioMode("ANIMATION")}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    studioMode === "ANIMATION"
                      ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg"
                      : "text-ink-dim hover:text-ink"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-cyan-300 animate-ping" />
                  AniMotion 60 FPS Video
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowNewProjectModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-panel2 border border-line text-ink hover:border-pink/40 text-xs font-semibold transition-all duration-200"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                New Project
              </button>
            </div>
          </div>

          {/* Project Selector Bar */}
          <div className="mt-6 flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
            {projects.map((proj) => {
              const isSelected = proj.id === selectedProjectId
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setSelectedProjectId(proj.id)}
                  className={`flex items-center gap-3 px-4 py-2 rounded-xl border text-xs font-medium transition-all duration-200 shrink-0 ${
                    isSelected
                      ? "bg-pink/15 border-pink text-ink shadow-pink-glow"
                      : "bg-panel2/40 border-line text-ink-dim hover:border-pink/40 hover:text-ink"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-pink animate-pulse" />
                  <span className="font-semibold">{proj.title}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-void/60 text-ink-faint border border-line">
                    {proj.style_preset}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Main Studio Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* ========================================================================= */}
        {/* TAB 1: MANGA CANVAS & STORYBOARD (V12)                                    */}
        {/* ========================================================================= */}
        {studioMode === "MANGA" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Left Column: Project Config & Character Roster (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Active Project Card */}
              <div className="rounded-2xl border border-line bg-panel2/30 p-5 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-pink">Active Project</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                    {activeProject.status}
                  </span>
                </div>
                <h2 className="mt-2 text-xl font-bold text-ink">{activeProject.title}</h2>
                <p className="text-xs text-ink-dim mt-1 font-mono">{activeProject.genre}</p>
                {activeProject.logline && (
                  <p className="text-xs text-ink-dim mt-3 italic border-l-2 border-pink/40 pl-3 leading-relaxed">
                    &ldquo;{activeProject.logline}&rdquo;
                  </p>
                )}

                {/* Target pages & preset */}
                <div className="mt-4 pt-4 border-t border-line/60 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-ink-faint block">Style Preset</span>
                    <span className="font-semibold text-pink">{activeProject.style_preset}</span>
                  </div>
                  <div>
                    <span className="text-ink-faint block">Target Length</span>
                    <span className="font-semibold text-ink">{activeProject.target_pages} Pages</span>
                  </div>
                </div>

                {/* Dispatch to AniMotion Trigger Button */}
                <button
                  type="button"
                  onClick={handleDispatchAnimation}
                  disabled={isDispatchingAnim}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg hover:shadow-cyan-glow transition-all"
                >
                  <span>⚡ Animate Storyboard to 60 FPS Video</span>
                </button>
              </div>

              {/* Style Preset Selector */}
              <div className="rounded-2xl border border-line bg-panel2/20 p-5">
                <h3 className="text-sm font-semibold text-ink mb-3 flex items-center justify-between">
                  <span>Diffusion Preset</span>
                  <span className="text-[10px] font-mono text-ink-faint">SDXL / ControlNet</span>
                </h3>
                <div className="space-y-2">
                  {STYLE_PRESETS.map((preset) => {
                    const isActive = activeProject.style_preset === preset.id
                    return (
                      <div
                        key={preset.id}
                        className={`p-3 rounded-xl border transition-all text-xs ${
                          isActive
                            ? `bg-gradient-to-r ${preset.color} bg-opacity-10 shadow-sm`
                            : "border-line/60 bg-void/40 text-ink-dim hover:border-line"
                        }`}
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span>{preset.label}</span>
                          <span className="text-[10px] font-mono">{preset.badge}</span>
                        </div>
                        <p className="mt-1 text-[11px] text-ink-faint leading-relaxed">{preset.desc}</p>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Character Cast Manager */}
              <div className="rounded-2xl border border-line bg-panel2/20 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
                    <span>Cast Roster</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-void text-pink border border-pink/30 font-mono">
                      {activeCharacters.length}
                    </span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowAddCharModal(true)}
                    className="text-xs text-pink hover:text-pink-light flex items-center gap-1 font-medium"
                  >
                    <span>+ Add</span>
                  </button>
                </div>

                {activeCharacters.length === 0 ? (
                  <div className="text-center py-6 text-ink-faint text-xs">
                    No characters registered yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeCharacters.map((char) => (
                      <div
                        key={char.id}
                        className="p-3 rounded-xl border border-line/70 bg-void/50 flex items-start gap-3"
                      >
                        {char.reference_image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={char.reference_image_url}
                            alt={char.name}
                            className="w-12 h-12 rounded-lg object-cover border border-line shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-panel2 border border-line flex items-center justify-center text-xs font-bold text-pink shrink-0">
                            {char.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-xs text-ink truncate">{char.name}</span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-pink/10 text-pink border border-pink/20 font-mono">
                              {char.role}
                            </span>
                          </div>
                          <p className="text-[11px] text-ink-dim mt-1 line-clamp-2 leading-relaxed">
                            {char.visual_description}
                          </p>
                          <div className="mt-2 flex items-center gap-2 text-[9px] font-mono text-cyan-400">
                            <span>✓ IP-Adapter Zero-Shot</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Screenplay Generation & Visual Storyboard Canvas (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* MangaScript AI Generator Input */}
              <div className="rounded-2xl border border-line bg-panel2/30 p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-pink flex items-center gap-2">
                    <span>✦</span> MangaScript AI Screenplay Engine
                  </span>
                  <span className="text-xs font-mono text-ink-faint">Model: gpt-4o-mini / V12 Pipeline</span>
                </div>
                <p className="text-xs text-ink-dim mb-4">
                  Enter your chapter beat or narrative outline. The engine will decompose the prompt into a 4-stage manga screenplay with shot angles, character staging, dialogue bubbles, and Japanese onomatopoeia SFX.
                </p>

                <div className="relative">
                  <textarea
                    value={promptInput}
                    onChange={(e) => setPromptInput(e.target.value)}
                    rows={3}
                    placeholder="Describe scene action, conflict, dialogue, and environment..."
                    className="w-full rounded-xl border border-line bg-void/90 px-4 py-3 text-sm text-ink placeholder-ink-faint focus:border-pink focus:ring-1 focus:ring-pink focus:outline-none transition-all"
                  />
                </div>

                <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  {statusMessage ? (
                    <span className="text-xs text-cyan-400 font-mono animate-fade-in truncate">
                      {statusMessage}
                    </span>
                  ) : (
                    <span className="text-xs text-ink-faint">
                      Zero-shot IP-Adapter character conditioning active.
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={handleGenerateScript}
                    disabled={isGenerating}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-pink text-white text-sm font-semibold hover:bg-pink-dark disabled:opacity-50 transition-all shadow-pink-glow"
                  >
                    {isGenerating ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>Decomposing Screenplay...</span>
                      </>
                    ) : (
                      <>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                        </svg>
                        <span>Generate Screenplay</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Storyboard & Page Viewer */}
              <div className="rounded-2xl border border-line bg-panel2/20 p-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-line">
                  <div>
                    <span className="text-xs font-mono uppercase text-ink-faint">Active Storyboard Spec</span>
                    <h3 className="text-lg font-bold text-ink">{activeScript.title}</h3>
                  </div>

                  {/* Page Navigator */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-ink-faint">Page:</span>
                    {activeScript.pages.map((p) => (
                  <button
                    key={p.page_number}
                    type="button"
                    onClick={() => setActivePageNumber(p.page_number)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                      activePageNumber === p.page_number
                        ? "bg-pink text-white shadow-pink-glow"
                        : "bg-void border border-line text-ink-dim hover:border-pink/40"
                    }`}
                  >
                    {p.page_number}
                  </button>
                ))}
                <span className="text-[10px] px-2 py-1 rounded bg-void text-cyan-400 font-mono border border-line">
                  {activePage?.layout_template}
                </span>
              </div>
            </div>

            {/* Storyboard Panels Breakdown */}
            <div className="mt-6 space-y-6">
              {activePage?.panels.map((panel) => (
                <div
                  key={panel.panel_number}
                  className="rounded-xl border border-line/80 bg-void/60 p-4 transition-all hover:border-pink/40"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-pink/20 text-pink border border-pink/40 flex items-center justify-center text-xs font-bold font-mono">
                        {panel.panel_number}
                      </span>
                      <span className="text-xs font-bold text-ink uppercase tracking-wide">
                        {panel.shot_type.replace(/_/g, " ")}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-panel2 text-ink-dim border border-line">
                        Angle: {panel.camera_angle}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-panel2 text-cyan-400 border border-cyan-500/30">
                        Box: [{panel.bounding_box.x_min}%, {panel.bounding_box.y_min}% - {panel.bounding_box.x_max}%, {panel.bounding_box.y_max}%]
                      </span>
                    </div>
                  </div>

                  {/* Visual Prompt */}
                  <p className="text-xs text-ink leading-relaxed font-sans bg-panel2/40 p-3 rounded-lg border border-line/40">
                    <span className="text-ink-faint font-mono text-[10px] block mb-1">VISUAL PROMPT (DIFFUSION DIRECTIVE)</span>
                    {panel.visual_prompt}
                  </p>

                  {/* Dialogue & SFX Badges */}
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {panel.dialogue_bubbles && panel.dialogue_bubbles.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono uppercase text-ink-faint block">Dialogue Bubbles</span>
                        {panel.dialogue_bubbles.map((bubble, idx) => (
                          <div
                            key={idx}
                            className="p-2 rounded-lg bg-panel2/30 border border-line text-ink-dim flex items-start gap-2 text-[11px]"
                          >
                            <span className="font-bold text-pink shrink-0">{bubble.speaker_name}:</span>
                            <span className="italic leading-snug">&ldquo;{bubble.text}&rdquo;</span>
                            <span className="text-[9px] font-mono px-1 rounded bg-void text-ink-faint ml-auto shrink-0">
                              {bubble.type}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {panel.sound_effects && panel.sound_effects.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono uppercase text-ink-faint block">Japanese Onomatopoeia (SFX)</span>
                        <div className="flex flex-wrap gap-2">
                          {panel.sound_effects.map((sfx, idx) => (
                            <div
                              key={idx}
                              className="px-2.5 py-1 rounded-lg bg-pink/10 border border-pink/30 text-pink text-xs font-mono flex items-center gap-1.5"
                            >
                              <span className="font-black tracking-wider text-sm">{sfx.japanese_sfx}</span>
                              <span className="text-[10px] text-ink-faint">({sfx.english_meaning})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Visual Manga Canvas Simulator */}
            <div className="mt-8 pt-6 border-t border-line">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono uppercase text-pink">
                  ✦ MangaCanvas 300 DPI Black &amp; White Compositor
                </span>
                <span className="text-xs font-mono text-ink-faint">Simulated Halftone Dot Canvas</span>
              </div>

              {/* Visual Comic Page Mockup */}
              <div className="aspect-[1/1.414] w-full max-w-xl mx-auto rounded-xl bg-white text-black p-4 shadow-2xl border-4 border-black relative overflow-hidden flex flex-col justify-between">
                {/* Simulated Comic Panels */}
                <div className="flex-1 grid grid-rows-3 gap-2">
                  <div className="border-2 border-black p-3 relative bg-gradient-to-br from-neutral-100 to-neutral-200 overflow-hidden flex flex-col justify-between">
                    <div className="absolute top-2 right-2 text-2xl font-black font-serif italic text-black/80 tracking-tighter transform rotate-3">
                      {activePage?.panels[0]?.sound_effects?.[0]?.japanese_sfx || "DOKI DOKI"}
                    </div>
                    <div className="text-[10px] font-mono font-bold text-neutral-600 uppercase">
                      Panel 1: {activePage?.panels[0]?.shot_type}
                    </div>
                    <p className="text-[11px] font-serif leading-tight text-neutral-800 line-clamp-2">
                      {activePage?.panels[0]?.visual_prompt}
                    </p>
                    {activePage?.panels[0]?.dialogue_bubbles?.[0] && (
                      <div className="self-end bg-white border border-black rounded-full px-3 py-1 shadow-sm text-[10px] font-sans font-bold max-w-[80%]">
                        {activePage.panels[0].dialogue_bubbles[0].text}
                      </div>
                    )}
                  </div>

                  <div className="border-2 border-black grid grid-cols-2 gap-2 p-1 bg-neutral-100">
                    <div className="border border-black p-2 bg-white flex flex-col justify-between">
                      <div className="text-[9px] font-mono font-bold text-neutral-500">Panel 2</div>
                      <p className="text-[10px] font-serif line-clamp-3">
                        {activePage?.panels[1]?.visual_prompt || "Close-up reaction frame with intense crosshatching."}
                      </p>
                      {activePage?.panels[1]?.dialogue_bubbles?.[0] && (
                        <div className="bg-white border border-black rounded-full px-2 py-0.5 text-[9px] font-bold self-start mt-1">
                          {activePage.panels[1].dialogue_bubbles[0].text}
                        </div>
                      )}
                    </div>
                    <div className="border border-black p-2 bg-white flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute inset-0 flex items-center justify-center opacity-15 text-5xl font-black italic">
                        {activePage?.panels[1]?.sound_effects?.[0]?.japanese_sfx || "DONN"}
                      </div>
                      <div className="text-[9px] font-mono font-bold text-neutral-500">Panel 3</div>
                      <p className="text-[10px] font-serif line-clamp-3 z-10">
                        {activePage?.panels[2]?.visual_prompt || "Speed lines clash impact point."}
                      </p>
                    </div>
                  </div>

                  <div className="border-2 border-black p-3 bg-neutral-900 text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute right-4 bottom-2 text-3xl font-black italic tracking-widest text-white/90">
                      {activePage?.panels[2]?.sound_effects?.[0]?.japanese_sfx || "BA-CHIII!"}
                    </div>
                    <div className="text-[10px] font-mono font-bold text-neutral-400">Panel 4: Action Climax</div>
                    <p className="text-[11px] font-serif italic text-neutral-200 max-w-[75%]">
                      {activePage?.panels[2]?.visual_prompt}
                    </p>
                    <div className="text-[9px] font-mono text-neutral-500">AniVerse Typeset v12</div>
                  </div>
                </div>

                <div className="mt-2 text-center text-[9px] font-mono text-neutral-500 tracking-widest">
                  CHAPTER {activeScript.chapter_number} • PAGE {activePageNumber} • 300 DPI SDXL LINEART
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: ANIMOTION VIDEO ANIMATION & MULTI-CHARACTER VOICE DUBBING (V13)   */}
        {/* ========================================================================= */}
        {studioMode === "ANIMATION" && (
          <div className="space-y-8 animate-fade-in">
            {/* Top Control Deck: Target FPS & GPU Dispatcher */}
            <div className="rounded-2xl border border-cyan-500/40 bg-panel2/40 p-6 backdrop-blur-md relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 mb-1">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <span>ANIMOTION SVD + RIFE 4K 60FPS CLUSTER</span>
                  </div>
                  <h2 className="text-2xl font-bold text-ink flex items-center gap-3">
                    <span>{activeAnimProject.manga_title || activeProject.title}</span>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-mono">
                      {activeAnimProject.status}
                    </span>
                  </h2>
                  <p className="text-xs text-ink-dim mt-1">
                    Automated frame synthesis, RIFE intermediate flow interpolation, and Wav2Lip lip-syncing.
                  </p>
                </div>

                {/* Controls: FPS toggle and Re-dispatch button */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center rounded-xl bg-void border border-line p-1">
                    {[24, 30, 60].map((fps) => (
                      <button
                        key={fps}
                        type="button"
                        onClick={() => setTargetFps(fps)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                          targetFps === fps
                            ? "bg-cyan-500 text-white shadow-sm"
                            : "text-ink-dim hover:text-ink"
                        }`}
                      >
                        {fps} FPS
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleDispatchAnimation}
                    disabled={isDispatchingAnim}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-bold shadow-cyan-glow hover:brightness-110 transition-all"
                  >
                    <span>⚡ Render 60 FPS Cut</span>
                  </button>
                </div>
              </div>

              {/* Real-time Render Queue Progress Bar */}
              <div className="mt-6 pt-5 border-t border-line/60">
                <div className="flex items-center justify-between text-xs font-mono mb-2">
                  <span className="text-cyan-400">
                    GPU Job: {activeJob?.gpu_provider || "MODAL_A10G"} ({activeJob?.current_stage || "Ready"})
                  </span>
                  <span className="font-bold text-ink">{activeJob?.progress_percentage ?? 100}%</span>
                </div>
                <div className="h-2 w-full bg-void rounded-full overflow-hidden border border-line">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-400 via-pink to-purple-500 transition-all duration-500"
                    style={{ width: `${activeJob?.progress_percentage ?? 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Middle Grid: Video Player + Multi-Track Audio (8 cols) & Voice Dubbing Console (4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left: 4K 60FPS Video Player Deck (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-2xl border border-line bg-panel2/30 p-5 backdrop-blur-md">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono text-pink flex items-center gap-1.5 font-bold">
                      <span>▶</span> EPISODE 1 MASTER CUT
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-void text-cyan-400 border border-cyan-500/30">
                      60 FPS RIFE • 4K Real-ESRGAN
                    </span>
                  </div>

                  {/* HTML5 Video Player */}
                  <div className="aspect-video w-full rounded-xl overflow-hidden bg-black border border-line relative shadow-2xl">
                    <video
                      controls
                      poster={activeEpisode.thumbnail_url}
                      className="w-full h-full object-cover"
                      src={activeEpisode.video_url}
                    >
                      Your browser does not support HTML5 video playback.
                    </video>
                  </div>

                  {/* Multi-Track Audio Switcher Deck */}
                  <div className="mt-4 pt-4 border-t border-line/60">
                    <span className="text-xs font-mono text-ink-faint block mb-2 uppercase">
                      Multi-Track Spatial Audio Mixer (AniVoice)
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setTrackDialogue(!trackDialogue)}
                        className={`p-2.5 rounded-xl border text-xs font-mono flex items-center justify-between transition-all ${
                          trackDialogue
                            ? "bg-pink/15 border-pink text-pink shadow-sm"
                            : "bg-void/60 border-line text-ink-faint"
                        }`}
                      >
                        <span>🎙️ Dialogue</span>
                        <span className="text-[10px]">{trackDialogue ? "ON" : "MUTE"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setTrackFoley(!trackFoley)}
                        className={`p-2.5 rounded-xl border text-xs font-mono flex items-center justify-between transition-all ${
                          trackFoley
                            ? "bg-cyan-500/15 border-cyan-500 text-cyan-300 shadow-sm"
                            : "bg-void/60 border-line text-ink-faint"
                        }`}
                      >
                        <span>🌧️ Foley SFX</span>
                        <span className="text-[10px]">{trackFoley ? "ON" : "MUTE"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setTrackOst(!trackOst)}
                        className={`p-2.5 rounded-xl border text-xs font-mono flex items-center justify-between transition-all ${
                          trackOst
                            ? "bg-purple-500/15 border-purple-500 text-purple-300 shadow-sm"
                            : "bg-void/60 border-line text-ink-faint"
                        }`}
                      >
                        <span>🎵 Synth OST</span>
                        <span className="text-[10px]">{trackOst ? "ON" : "MUTE"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Character Voice Dubbing Console (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="rounded-2xl border border-line bg-panel2/30 p-5 backdrop-blur-md">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                      <span>AniVoice Dubbing Console</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-pink/10 text-pink border border-pink/30">
                        VITS + Wav2Lip
                      </span>
                    </h3>
                  </div>

                  {/* Character Voice Selector */}
                  <div className="space-y-4 text-xs">
                    <div>
                      <label className="block text-ink-dim mb-1 font-semibold">Character Cast Voice</label>
                      <select
                        value={selectedVoiceCharId}
                        onChange={(e) => setSelectedVoiceCharId(e.target.value)}
                        className="w-full rounded-xl border border-line bg-void/90 px-3 py-2 text-ink focus:border-pink focus:outline-none"
                      >
                        {SEED_CHARACTER_VOICES.map((v) => (
                          <option key={v.id} value={v.character_id} className="bg-void text-ink">
                            {v.character_name} ({v.voice_model_type})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Language Selector */}
                    <div>
                      <label className="block text-ink-dim mb-1 font-semibold">Dubbing Language</label>
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { code: "ja", label: "Japanese (日本語)" },
                          { code: "en", label: "English" },
                          { code: "hi", label: "Hindi (हिन्दी)" },
                          { code: "es", label: "Spanish" },
                        ].map((l) => (
                          <button
                            key={l.code}
                            type="button"
                            onClick={() => setSelectedLanguage(l.code)}
                            className={`py-1.5 px-2 rounded-lg border text-center font-mono font-bold text-[11px] transition-all ${
                              selectedLanguage === l.code
                                ? "bg-pink text-white border-pink"
                                : "bg-void border-line text-ink-dim hover:text-ink"
                            }`}
                          >
                            {l.code.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Emotion Prosody Tags */}
                    <div>
                      <label className="block text-ink-dim mb-1 font-semibold">Emotional Prosody Preset</label>
                      <div className="flex flex-wrap gap-1.5">
                        {EMOTION_TAGS.map((emo) => (
                          <button
                            key={emo.tag}
                            type="button"
                            onClick={() => setSelectedEmotion(emo.tag)}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-all flex items-center gap-1 ${
                              selectedEmotion === emo.tag
                                ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                                : "bg-void border-line text-ink-dim hover:text-ink"
                            }`}
                          >
                            <span>{emo.icon}</span>
                            <span>{emo.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Dialogue Line Input */}
                    <div>
                      <label className="block text-ink-dim mb-1 font-semibold">Dialogue Line to Synthesize</label>
                      <textarea
                        rows={2}
                        value={dialogueInput}
                        onChange={(e) => setDialogueInput(e.target.value)}
                        placeholder="Enter character line..."
                        className="w-full rounded-xl border border-line bg-void/90 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleSynthesizeVoice}
                      className="w-full py-2.5 rounded-xl bg-pink text-white font-bold text-xs hover:bg-pink-dark shadow-pink-glow transition-all"
                    >
                      🎙️ Synthesize &amp; Align Phonemes (Wav2Lip)
                    </button>

                    {/* Audio Preview Card */}
                    {synthesizedVoiceResult && (
                      <div className="p-3.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 animate-fade-in space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-cyan-300 font-bold">{synthesizedVoiceResult.prosodyTag}</span>
                          <span className="text-ink-faint">{synthesizedVoiceResult.phonemeCount} phonemes aligned</span>
                        </div>
                        <audio controls className="w-full h-8" src={synthesizedVoiceResult.audioUrl}>
                          Your browser does not support audio playback.
                        </audio>
                      </div>
                    )}
                  </div>
                </div>

                {/* Autonomous Animation Swarm Status Card */}
                <div className="rounded-2xl border border-line bg-panel2/20 p-5 space-y-3">
                  <h4 className="text-xs font-mono uppercase text-ink-faint flex items-center justify-between">
                    <span>Autonomous Swarm Agents</span>
                    <span className="text-cyan-400">4 Active</span>
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-void border border-line flex items-center justify-between">
                      <div>
                        <span className="font-bold text-ink">DirectorAgent</span>
                        <span className="block text-[10px] text-ink-faint">Pacing, Camera Pan, Cut Timing</span>
                      </div>
                      <span className="text-[10px] font-mono text-cyan-400">COMPLETED</span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-void border border-line flex items-center justify-between">
                      <div>
                        <span className="font-bold text-ink">VoiceSynthAgent</span>
                        <span className="block text-[10px] text-ink-faint">VITS Emotional Dialogue + Wav2Lip</span>
                      </div>
                      <span className="text-[10px] font-mono text-cyan-400">ACTIVE</span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-void border border-line flex items-center justify-between">
                      <div>
                        <span className="font-bold text-ink">AudioFXAgent</span>
                        <span className="block text-[10px] text-ink-faint">Spatial Foley SFX + Synth OST</span>
                      </div>
                      <span className="text-[10px] font-mono text-cyan-400">SYNCED</span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-void border border-line flex items-center justify-between">
                      <div>
                        <span className="font-bold text-ink">RendererAgent</span>
                        <span className="block text-[10px] text-ink-faint">Modal A10G SVD-XT + RIFE 60 FPS</span>
                      </div>
                      <span className="text-[10px] font-mono text-pink animate-pulse">RENDERING</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* New Project Modal */}
      {showNewProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-line bg-void p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="text-lg font-bold text-ink">New Manga Project</h3>
              <button
                type="button"
                onClick={() => setShowNewProjectModal(false)}
                className="text-ink-dim hover:text-ink text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Celestial Blade"
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Genre</label>
                <input
                  type="text"
                  required
                  value={newGenre}
                  onChange={(e) => setNewGenre(e.target.value)}
                  placeholder="e.g. Dark Fantasy, Cyberpunk"
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Logline / Premise</label>
                <textarea
                  rows={2}
                  value={newLogline}
                  onChange={(e) => setNewLogline(e.target.value)}
                  placeholder="Brief 1-sentence hook..."
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Style Preset</label>
                <select
                  value={newPreset}
                  onChange={(e) => setNewPreset(e.target.value as MangaStylePreset)}
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink focus:border-pink focus:outline-none"
                >
                  {STYLE_PRESETS.map((p) => (
                    <option key={p.id} value={p.id} className="bg-void text-ink">
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-line flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewProjectModal(false)}
                  className="px-4 py-2 rounded-lg border border-line text-ink-dim hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-pink text-white font-semibold hover:bg-pink-dark shadow-pink-glow"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Character Modal */}
      {showAddCharModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-line bg-void p-6 shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 className="text-lg font-bold text-ink">Add Cast Character</h3>
              <button
                type="button"
                onClick={() => setShowAddCharModal(false)}
                className="text-ink-dim hover:text-ink text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCharacter} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Character Name</label>
                <input
                  type="text"
                  required
                  value={charName}
                  onChange={(e) => setCharName(e.target.value)}
                  placeholder="e.g. Commander Sarah"
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Role</label>
                <select
                  value={charRole}
                  onChange={(e) => setCharRole(e.target.value as CharacterRole)}
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink focus:border-pink focus:outline-none"
                >
                  <option value="PROTAGONIST" className="bg-void text-ink">Protagonist</option>
                  <option value="ANTAGONIST" className="bg-void text-ink">Antagonist</option>
                  <option value="SUPPORTING" className="bg-void text-ink">Supporting</option>
                  <option value="EXTRA" className="bg-void text-ink">Extra</option>
                </select>
              </div>

              <div>
                <label className="block text-ink-dim mb-1 font-semibold">Visual Description (Zero-Shot IP-Adapter)</label>
                <textarea
                  rows={3}
                  required
                  value={charVisual}
                  onChange={(e) => setCharVisual(e.target.value)}
                  placeholder="Age, hairstyle, facial scars, clothing materials, weapon specs..."
                  className="w-full rounded-lg border border-line bg-panel2/60 px-3 py-2 text-ink placeholder-ink-faint focus:border-pink focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-line flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCharModal(false)}
                  className="px-4 py-2 rounded-lg border border-line text-ink-dim hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-pink text-white font-semibold hover:bg-pink-dark shadow-pink-glow"
                >
                  Register Character
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
