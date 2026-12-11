"use client"

import { useEffect, useRef, useState, useMemo } from "react"
import Link from "next/link"
import {
  type SpatialRoom,
  type SpatialRoomTemplate,
  type RoomParticipant,
  type ScreeningRoomState,
  SEED_SPATIAL_ROOMS,
  SEED_SCREENING_STATE,
  calculateSpatialAudioAttenuation,
  calculateScreeningDrift,
} from "@/core/clients/spatial"
import {
  fetchSpatialRoomsAction,
  createSpatialRoomAction,
  updateAvatarPositionAction,
  syncScreeningStateAction,
} from "@/app/actions/spatial"

export default function SpatialMetaversePage() {
  const [rooms, setRooms] = useState<SpatialRoom[]>(SEED_SPATIAL_ROOMS)
  const [activeRoomId, setActiveRoomId] = useState<string>(SEED_SPATIAL_ROOMS[0].id)
  const [userPos, setUserPos] = useState<{ x: number; y: number; z: number }>({ x: 0, y: 0, z: 0 })
  const [userRotation, setUserRotation] = useState<number>(0)
  const [isMuted, setIsMuted] = useState<boolean>(false)
  const [isSpatialAudioActive, setIsSpatialAudioActive] = useState<boolean>(true)
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false)
  const [newRoomName, setNewRoomName] = useState<string>("")
  const [newRoomTemplate, setNewRoomTemplate] = useState<SpatialRoomTemplate>("CONVENTION_HALL")

  // Theater Screening state
  const [screeningState, setScreeningState] = useState<ScreeningRoomState>(SEED_SCREENING_STATE)
  const [clientVideoTime, setClientVideoTime] = useState<number>(SEED_SCREENING_STATE.currentTimeSeconds)
  const [driftStatus, setDriftStatus] = useState<{ driftMs: number; needsCorrection: boolean; recommendedAction: string }>({
    driftMs: 8,
    needsCorrection: false,
    recommendedAction: "NONE",
  })

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  // Multi-user participants mock
  const [participants, setParticipants] = useState<RoomParticipant[]>([
    {
      userId: "usr-kira-02",
      username: "Kira_Ronin",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80",
      modelUrl: "/assets/3d/avatars/ronin.glb",
      position: { x: 5.2, y: 0, z: -3.8 },
      rotationY: 45,
      isMuted: false,
      isSpeaking: true,
    },
    {
      userId: "usr-lyra-03",
      username: "Lyra_Cyber",
      avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80",
      modelUrl: "/assets/3d/avatars/scout.glb",
      position: { x: -6.4, y: 0, z: 4.1 },
      rotationY: -30,
      isMuted: true,
      isSpeaking: false,
    },
    {
      userId: "usr-zane-04",
      username: "Zane_MangaPro",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80",
      modelUrl: "/assets/3d/avatars/dojo.glb",
      position: { x: 2.1, y: 0, z: 8.5 },
      rotationY: 180,
      isMuted: false,
      isSpeaking: false,
    },
  ])

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === activeRoomId) || rooms[0],
    [rooms, activeRoomId]
  )

  // Load rooms from server action on mount
  useEffect(() => {
    async function loadRooms() {
      const res = await fetchSpatialRoomsAction()
      if (res.success && res.rooms.length > 0) {
        setRooms(res.rooms)
      }
    }
    loadRooms()
  }, [])

  // Keyboard navigation listener (WASD / Arrow Keys)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const step = 0.8
      setUserPos((prev) => {
        let { x, y, z } = prev
        let newRot = userRotation

        if (e.key === "w" || e.key === "ArrowUp") {
          z = Math.max(-18, z - step)
          newRot = 0
        } else if (e.key === "s" || e.key === "ArrowDown") {
          z = Math.min(18, z + step)
          newRot = 180
        } else if (e.key === "a" || e.key === "ArrowLeft") {
          x = Math.max(-18, x - step)
          newRot = -90
        } else if (e.key === "d" || e.key === "ArrowRight") {
          x = Math.min(18, x + step)
          newRot = 90
        } else {
          return prev
        }

        setUserRotation(newRot)
        return { x: Math.round(x * 10) / 10, y, z: Math.round(z * 10) / 10 }
      })
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [userRotation])

  // Sync avatar position with server
  useEffect(() => {
    const timer = setTimeout(() => {
      updateAvatarPositionAction("/assets/3d/avatars/cyber_scout.glb", userPos)
    }, 600)
    return () => clearTimeout(timer)
  }, [userPos])

  // Real-time screening drift calculation loop
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeRoom.room_template === "THEATER_SCREENING") {
        setClientVideoTime((prev) => {
          const next = prev + 0.5
          const drift = calculateScreeningDrift(
            next,
            screeningState.currentTimeSeconds,
            screeningState.lastSyncedAtMs,
            screeningState.isPlaying
          )
          setDriftStatus(drift)
          return next
        })
      }
    }, 500)

    return () => clearInterval(interval)
  }, [activeRoom, screeningState])

  // 3D Isometric WebGL Canvas Rendering Engine
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animId: number
    const width = (canvas.width = canvas.parentElement?.clientWidth || 800)
    const height = (canvas.height = 540)

    const originX = width / 2
    const originY = height / 2 + 30
    const scale = 22

    // Convert 3D world coords (X, Z) to 2D isometric projection
    function toIso(x: number, z: number, y = 0) {
      const isoX = originX + (x - z) * (scale * 0.866)
      const isoY = originY + (x + z) * (scale * 0.5) - y * scale
      return { x: isoX, y: isoY }
    }

    let pulse = 0

    function render() {
      if (!ctx || !canvas) return

      pulse += 0.03
      ctx.clearRect(0, 0, width, height)

      // 1. Draw 3D Isometric Cyber Grid
      const gridSize = 14
      ctx.lineWidth = 1
      ctx.strokeStyle = "rgba(63, 224, 208, 0.12)"

      for (let i = -gridSize; i <= gridSize; i++) {
        const p1 = toIso(i, -gridSize)
        const p2 = toIso(i, gridSize)
        ctx.beginPath()
        ctx.moveTo(p1.x, p1.y)
        ctx.lineTo(p2.x, p2.y)
        ctx.stroke()

        const p3 = toIso(-gridSize, i)
        const p4 = toIso(gridSize, i)
        ctx.beginPath()
        ctx.moveTo(p3.x, p3.y)
        ctx.lineTo(p4.x, p4.y)
        ctx.stroke()
      }

      // 2. Draw Room Podium / Theater Projection Screen
      if (activeRoom.room_template === "THEATER_SCREENING") {
        const s1 = toIso(-8, -14, 0)
        const s2 = toIso(8, -14, 0)
        const s3 = toIso(8, -14, 8)
        const s4 = toIso(-8, -14, 8)

        ctx.fillStyle = "rgba(10, 15, 30, 0.85)"
        ctx.beginPath()
        ctx.moveTo(s1.x, s1.y)
        ctx.lineTo(s2.x, s2.y)
        ctx.lineTo(s3.x, s3.y)
        ctx.lineTo(s4.x, s4.y)
        ctx.closePath()
        ctx.fill()

        ctx.strokeStyle = "#00F0FF"
        ctx.lineWidth = 2
        ctx.shadowBlur = 15
        ctx.shadowColor = "rgba(0, 240, 255, 0.6)"
        ctx.stroke()
        ctx.shadowBlur = 0

        // Screen Hologram Glow
        const center = toIso(0, -14, 4)
        ctx.fillStyle = "rgba(0, 240, 255, 0.85)"
        ctx.font = "bold 12px monospace"
        ctx.textAlign = "center"
        ctx.fillText("4K THEATER PROJECTION", center.x, center.y - 10)
      } else {
        // Convention Center Hologram Beacon
        const beacon = toIso(0, 0, 0)
        ctx.beginPath()
        ctx.arc(beacon.x, beacon.y, 25 + Math.sin(pulse) * 4, 0, Math.PI * 2)
        ctx.fillStyle = "rgba(255, 42, 133, 0.25)"
        ctx.fill()
        ctx.strokeStyle = "#FF2A85"
        ctx.lineWidth = 1.5
        ctx.stroke()
      }

      // 3. Draw Other Room Participants
      participants.forEach((p) => {
        const iso = toIso(p.position.x, p.position.z, 0)

        // Spatial Audio Radius Ring
        if (p.isSpeaking) {
          ctx.beginPath()
          ctx.arc(iso.x, iso.y, 16 + Math.sin(pulse * 3) * 6, 0, Math.PI * 2)
          ctx.strokeStyle = "rgba(63, 224, 208, 0.7)"
          ctx.lineWidth = 1.8
          ctx.stroke()
        }

        // Avatar Base Cylinder
        ctx.beginPath()
        ctx.arc(iso.x, iso.y, 8, 0, Math.PI * 2)
        ctx.fillStyle = "#FF2A85"
        ctx.fill()

        // Avatar Body / Hologram Pillar
        ctx.beginPath()
        ctx.moveTo(iso.x, iso.y)
        ctx.lineTo(iso.x, iso.y - 24)
        ctx.strokeStyle = "rgba(255, 42, 133, 0.9)"
        ctx.lineWidth = 3
        ctx.stroke()

        // Avatar Head
        ctx.beginPath()
        ctx.arc(iso.x, iso.y - 28, 6, 0, Math.PI * 2)
        ctx.fillStyle = "#FFFFFF"
        ctx.fill()

        // Username Tag
        ctx.font = "10px monospace"
        ctx.fillStyle = "#FFFFFF"
        ctx.textAlign = "center"
        ctx.fillText(p.username, iso.x, iso.y - 38)
      })

      // 4. Draw User Avatar (You)
      const userIso = toIso(userPos.x, userPos.z, 0)

      // User Pulse Ring
      ctx.beginPath()
      ctx.arc(userIso.x, userIso.y, 12 + Math.sin(pulse) * 2, 0, Math.PI * 2)
      ctx.strokeStyle = "rgba(0, 240, 255, 0.9)"
      ctx.lineWidth = 2
      ctx.shadowBlur = 10
      ctx.shadowColor = "#00F0FF"
      ctx.stroke()
      ctx.shadowBlur = 0

      // User Avatar Body
      ctx.beginPath()
      ctx.moveTo(userIso.x, userIso.y)
      ctx.lineTo(userIso.x, userIso.y - 28)
      ctx.strokeStyle = "#00F0FF"
      ctx.lineWidth = 4
      ctx.stroke()

      // User Avatar Head
      ctx.beginPath()
      ctx.arc(userIso.x, userIso.y - 32, 7, 0, Math.PI * 2)
      ctx.fillStyle = "#00F0FF"
      ctx.fill()

      // "YOU" Eyebrow
      ctx.font = "bold 11px monospace"
      ctx.fillStyle = "#00F0FF"
      ctx.textAlign = "center"
      ctx.fillText("YOU (Spatial Pilot)", userIso.x, userIso.y - 44)

      animId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animId)
    }
  }, [userPos, participants, activeRoom])

  // Click-to-walk on 3D canvas
  function handleCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const clickY = e.clientY - rect.top

    const originX = rect.width / 2
    const originY = rect.height / 2 + 30
    const scale = 22

    // Reverse Isometric calculation
    const dx = clickX - originX
    const dy = clickY - originY

    const x = (dx / (scale * 0.866) + dy / (scale * 0.5)) / 2
    const z = (dy / (scale * 0.5) - dx / (scale * 0.866)) / 2

    setUserPos({
      x: Math.max(-18, Math.min(18, Math.round(x * 10) / 10)),
      y: 0,
      z: Math.max(-18, Math.min(18, Math.round(z * 10) / 10)),
    })
  }

  async function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault()
    if (!newRoomName.trim()) return

    const res = await createSpatialRoomAction(newRoomName, newRoomTemplate)
    if (res.success && res.room) {
      setRooms([res.room, ...rooms])
      setActiveRoomId(res.room.id)
      setShowCreateModal(false)
      setNewRoomName("")
    }
  }

  return (
    <div className="min-h-screen bg-void text-ink pb-16">
      {/* Top Header & Breadcrumbs */}
      <div className="border-b border-line bg-panel/70 backdrop-blur-md sticky top-0 z-30 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-mono text-ink-dim hover:text-cyan transition-colors"
            >
              ← Home
            </Link>
            <span className="text-ink-faint">/</span>
            <h1 className="text-lg font-display uppercase tracking-wider text-ink flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan animate-pulse" />
              Spatial WebXR Metaverse World
            </h1>
            <span className="hidden sm:inline-flex rounded-full bg-cyan/10 border border-cyan/30 px-2 py-0.5 text-[10px] font-mono text-cyan font-bold">
              V14.0 Enterprise
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsSpatialAudioActive(!isSpatialAudioActive)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border transition-all ${
                isSpatialAudioActive
                  ? "border-cyan bg-cyan/15 text-cyan"
                  : "border-line bg-void text-ink-dim"
              }`}
            >
              <span>🎧</span>
              <span>Spatial Audio: {isSpatialAudioActive ? "HRTF ON" : "STEREO"}</span>
            </button>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border transition-all ${
                isMuted
                  ? "border-pink bg-pink/15 text-pink"
                  : "border-line bg-void text-ink-dim hover:border-cyan"
              }`}
            >
              <span>{isMuted ? "🔇 Muted" : "🎙️ Mic Live"}</span>
            </button>

            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono border border-cyan bg-cyan text-void font-bold shadow-lg shadow-cyan/20 hover:bg-cyan/90 transition-all"
            >
              <span>+ Create Room</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 mt-6">
        {/* Room Templates Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {rooms.map((room) => {
            const isSelected = room.id === activeRoomId
            return (
              <button
                key={room.id}
                onClick={() => setActiveRoomId(room.id)}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  isSelected
                    ? "border-cyan bg-cyan/10 shadow-lg shadow-cyan/10"
                    : "border-line bg-panel/60 hover:border-line-bright"
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono text-cyan font-bold">
                    {room.room_template.replace("_", " ")}
                  </span>
                  <span className="text-[10px] font-mono text-ink-dim">
                    👥 {room.active_occupants || 12}/{room.max_capacity}
                  </span>
                </div>
                <div className="font-bold text-sm text-ink truncate">{room.name}</div>
              </button>
            )
          })}
        </div>

        {/* Main 3D Canvas & Radar Arena */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left / Center 3D Metaverse Arena */}
          <div className="lg:col-span-2 space-y-4">
            <div className="relative rounded-2xl border border-line bg-panel/90 overflow-hidden shadow-2xl">
              {/* Top Room Banner Overlay */}
              <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
                <div className="bg-void/80 backdrop-blur-md border border-line px-3 py-1 rounded-full text-xs font-mono flex items-center gap-2">
                  <span className="text-cyan">🌐 {activeRoom.name}</span>
                  <span className="text-ink-faint">|</span>
                  <span className="text-pink">60 FPS WebGL</span>
                </div>
                <div className="bg-void/80 backdrop-blur-md border border-line px-2.5 py-1 rounded-full text-xs font-mono text-ink-dim">
                  Pos: ({userPos.x}, {userPos.z})
                </div>
              </div>

              {/* 3D WebGL Canvas */}
              <canvas
                ref={canvasRef}
                onClick={handleCanvasClick}
                className="w-full h-[480px] cursor-crosshair block"
              />

              {/* Bottom Instructions Overlay */}
              <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none text-[11px] font-mono text-ink-dim bg-void/80 backdrop-blur-md border border-line px-3 py-1.5 rounded-xl">
                <span>🎮 Navigation: WASD / Arrow Keys or Click-to-Walk on 3D grid</span>
                <span className="text-cyan">Proximity Falloff: Active</span>
              </div>
            </div>

            {/* Synchronized 4K Screening Player (When in Screening Room) */}
            {activeRoom.room_template === "THEATER_SCREENING" && (
              <div className="rounded-2xl border border-cyan/30 bg-panel/95 p-4 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-pink animate-pulse" />
                    <h3 className="text-sm font-bold text-ink">
                      Synchronized 4K Screening Theater
                    </h3>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono">
                    <span className="text-ink-dim">
                      Drift:{" "}
                      <strong className={driftStatus.needsCorrection ? "text-pink" : "text-cyan"}>
                        {driftStatus.driftMs} ms
                      </strong>
                    </span>
                    <span className="rounded bg-cyan/15 px-2 py-0.5 text-cyan border border-cyan/30">
                      SLA: &lt; 25ms Sync
                    </span>
                  </div>
                </div>

                <div className="relative aspect-video rounded-xl overflow-hidden bg-void border border-line mb-3">
                  <video
                    ref={videoRef}
                    src={screeningState.videoUrl}
                    controls
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-mono text-ink-dim">
                  <span>Now Playing: {screeningState.title}</span>
                  <span>Host: {screeningState.hostUserId}</span>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Spatial Audio Radar & Room Participants */}
          <div className="space-y-4">
            {/* Spatial Audio Radar Widget */}
            <div className="rounded-2xl border border-line bg-panel/90 p-4 shadow-xl">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-ink mb-3 flex items-center justify-between">
                <span>Spatial Audio Radar</span>
                <span className="text-[10px] text-cyan">25m Range</span>
              </h3>

              {/* Radar Circle */}
              <div className="relative h-48 w-full rounded-xl bg-void/90 border border-line flex items-center justify-center overflow-hidden">
                {/* Concentric rings */}
                <div className="absolute h-40 w-40 rounded-full border border-cyan/15" />
                <div className="absolute h-24 w-24 rounded-full border border-cyan/20" />
                <div className="absolute h-10 w-10 rounded-full border border-cyan/30" />

                {/* Radar Sweep Line */}
                <div className="absolute inset-0 bg-[conic-gradient(from_0deg,transparent_0deg,rgba(0,240,255,0.25)_60deg,transparent_60deg)] animate-[spin_4s_linear_infinite]" />

                {/* Center User Dot */}
                <div className="absolute h-3 w-3 rounded-full bg-cyan shadow-lg shadow-cyan/80 z-10" />

                {/* Participant Dots on Radar */}
                {participants.map((p) => {
                  const att = calculateSpatialAudioAttenuation(userPos, p.position, 25)
                  const radarX = 50 + (p.position.x - userPos.x) * 2.2
                  const radarY = 50 + (p.position.z - userPos.z) * 2.2

                  return (
                    <div
                      key={p.userId}
                      className="absolute h-2.5 w-2.5 rounded-full bg-pink shadow-md shadow-pink/80 z-10 transition-all duration-300"
                      style={{
                        left: `${Math.max(5, Math.min(95, radarX))}%`,
                        top: `${Math.max(5, Math.min(95, radarY))}%`,
                      }}
                      title={`${p.username}: ${att.distance}m away (Vol: ${Math.round(
                        att.volume * 100
                      )}%)`}
                    />
                  )
                })}
              </div>

              {/* Audio Status List */}
              <div className="mt-4 space-y-2">
                <div className="text-[11px] font-mono text-ink-dim uppercase">
                  Nearby Voices in Range
                </div>
                {participants.map((p) => {
                  const att = calculateSpatialAudioAttenuation(userPos, p.position, 25)
                  return (
                    <div
                      key={p.userId}
                      className="flex items-center justify-between p-2 rounded-lg bg-void/50 border border-line text-xs font-mono"
                    >
                      <span className="text-ink flex items-center gap-1.5">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            p.isSpeaking ? "bg-cyan animate-pulse" : "bg-ink-faint"
                          }`}
                        />
                        {p.username}
                      </span>
                      <div className="flex items-center gap-2 text-ink-dim text-[11px]">
                        <span>{att.distance}m</span>
                        <span className="text-cyan font-bold">
                          {Math.round(att.volume * 100)}% vol
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Room Controls & Avatar Customization */}
            <div className="rounded-2xl border border-line bg-panel/90 p-4 shadow-xl">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-ink mb-3">
                Spatial Avatar Rig
              </h3>
              <div className="space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-ink-dim">
                  <span>Current Rig:</span>
                  <span className="text-cyan font-bold">Cyber Scout 3D</span>
                </div>
                <div className="flex items-center justify-between text-ink-dim">
                  <span>Inverse Kinematics:</span>
                  <span className="text-pink font-bold">Active (Head + Torso)</span>
                </div>
                <div className="flex items-center justify-between text-ink-dim">
                  <span>Active Shaders:</span>
                  <span className="text-ink">NEON_RIM, HOLOGRAM</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-void/80 backdrop-blur-md p-4 animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-line bg-panel p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line pb-3 mb-4">
              <h2 className="text-sm font-display uppercase tracking-wider text-ink">
                Create Spatial Metaverse Room
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-ink-dim hover:text-ink text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-ink-dim mb-1">Room Name</label>
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="e.g., Shonen Guild Battle Arena"
                  required
                  className="w-full rounded-xl border border-line bg-void px-3 py-2 text-sm text-ink focus:border-cyan focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-ink-dim mb-1">
                  Spatial Room Template
                </label>
                <select
                  value={newRoomTemplate}
                  onChange={(e) => setNewRoomTemplate(e.target.value as SpatialRoomTemplate)}
                  className="w-full rounded-xl border border-line bg-void px-3 py-2 text-sm text-ink focus:border-cyan focus:outline-none font-mono"
                >
                  <option value="CONVENTION_HALL">Convention Hall (Large Scale 100 Cap)</option>
                  <option value="GUILD_LOUNGE">Guild Lounge (Social 40 Cap)</option>
                  <option value="THEATER_SCREENING">Theater Screening (Sync Video 60 Cap)</option>
                  <option value="MANGA_DOJO">Manga Creators Dojo (Workshop 25 Cap)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-line bg-void px-4 py-2 text-xs font-mono text-ink-dim hover:text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl border border-cyan bg-cyan px-4 py-2 text-xs font-mono font-bold text-void hover:bg-cyan/90 shadow-lg shadow-cyan/20"
                >
                  Create Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
