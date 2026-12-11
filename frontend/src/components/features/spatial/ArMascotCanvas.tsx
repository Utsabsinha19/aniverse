"use client";

import { useState, useRef } from "react";
import {
  saveSpatialAnchor,
  calculateSpatialAudioPanner,
  type ArSpatialAnchor,
  type AnchorTransform,
} from "@/core/clients/spatial-ar";

interface ArMascotCanvasProps {
  userId?: string;
  initialAnchors?: ArSpatialAnchor[];
}

export default function ArMascotCanvas({
  userId = "usr-demo-01",
  initialAnchors = [],
}: ArMascotCanvasProps) {
  const [anchors, setAnchors] = useState<ArSpatialAnchor[]>(initialAnchors);
  const [isXrActive, setIsXrActive] = useState(false);
  const [mascotMood, setMascotMood] = useState<"happy" | "thinking" | "dancing">("happy");
  const [activeSpeech, setActiveSpeech] = useState<string>(
    "Konnichiwa! I am Ani, your spatial anime companion. Tap anywhere in your physical space to anchor me!"
  );
  const [mascotPos, setMascotPos] = useState<[number, number, number]>([0.0, -0.4, -1.2]);
  const [deviceProfile, setDeviceProfile] = useState<ArSpatialAnchor["device_profile"]>("WEBXR_MOBILE");

  async function handleAnchorSurface(label: string) {
    const newTransform: AnchorTransform = {
      position: mascotPos,
      rotation: [0, 0, 0, 1],
      scale: [1, 1, 1],
    };

    const saved = await saveSpatialAnchor({
      userId,
      roomLabel: label,
      transform: newTransform,
      deviceProfile,
    });

    setAnchors((prev) => [saved, ...prev]);
    setActiveSpeech(`Spatial Anchor placed on [${label}]. Synchronized with WebXR room mesh!`);
  }

  function handleInteract(action: "cheer" | "recommend" | "lore") {
    if (action === "cheer") {
      setMascotMood("dancing");
      setActiveSpeech("Sugoi! Let's watch the latest Cyberpunk Edgerunners episode together!");
    } else if (action === "recommend") {
      setMascotMood("thinking");
      setActiveSpeech("Analyzing your Anime DNA... Based on your high Mecha affinity, I suggest 86 Eighty-Six!");
    } else {
      setMascotMood("happy");
      setActiveSpeech("Did you know? AniVerse V17 runs sub-50ms neural dubbing directly on client WebGPU!");
    }
  }

  const panner = calculateSpatialAudioPanner([0, 0, 0], mascotPos);

  return (
    <div className="relative rounded-3xl border border-line bg-panel/70 p-6 backdrop-blur-xl shadow-2xl overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute top-0 right-0 h-64 w-64 bg-cyan/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 h-64 w-64 bg-pink/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-3 w-3 rounded-full bg-cyan animate-ping" />
            <h3 className="font-display text-xl font-bold tracking-wide text-ink">
              AniSpatial WebAR Hologram & Wearable Companion
            </h3>
          </div>
          <p className="mt-1 text-xs text-ink-dim font-mono">
            WebXR Hit-Test API • 6DoF Spatial Anchors • Apple Vision Pro & Quest 3 Ready
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={deviceProfile}
            onChange={(e) =>
              setDeviceProfile(e.target.value as ArSpatialAnchor["device_profile"])
            }
            className="rounded-xl border border-line bg-void px-3 py-1.5 text-xs font-mono text-cyan focus:outline-none"
          >
            <option value="WEBXR_MOBILE">Mobile WebXR (LiDAR)</option>
            <option value="VISION_PRO">Apple Vision Pro</option>
            <option value="QUEST_3">Meta Quest 3</option>
            <option value="SMART_GLASSES">WebXR Smart Glasses</option>
          </select>

          <button
            onClick={() => setIsXrActive(!isXrActive)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              isXrActive
                ? "bg-cyan text-void shadow-[0_0_15px_rgba(0,240,255,0.4)]"
                : "border border-cyan/40 text-cyan hover:bg-cyan/10"
            }`}
          >
            {isXrActive ? "AR Session Active 🥽" : "Launch WebXR AR"}
          </button>
        </div>
      </div>

      {/* AR Viewport Simulation */}
      <div className="relative z-10 mt-6 h-80 rounded-2xl border border-line/80 bg-void/90 overflow-hidden flex flex-col items-center justify-center p-6 text-center">
        {/* Spatial Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#00f0ff08_1px,transparent_1px),linear-gradient(to_bottom,#00f0ff08_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

        {/* 3D Holographic Mascot Representation */}
        <div className="relative flex flex-col items-center animate-bounce duration-1000">
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-tr from-pink via-purple-600 to-cyan p-1 shadow-[0_0_35px_rgba(0,240,255,0.35)]">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-void">
              <span className="text-5xl">
                {mascotMood === "happy" ? "🌸" : mascotMood === "dancing" ? "✨" : "💡"}
              </span>
            </div>
            {/* Holographic Ring */}
            <div className="absolute -inset-2 rounded-full border border-cyan/40 border-dashed animate-spin duration-3000 pointer-events-none" />
          </div>
          <span className="mt-2 font-display text-sm font-black text-white tracking-widest uppercase">
            Ani • Companion 3D
          </span>
          <span className="font-mono text-[9px] text-cyan font-bold">
            Pos: [{mascotPos.join(", ")}] • {panner.distance}m away
          </span>
        </div>

        {/* Mascot Speech Bubble */}
        <div className="relative z-20 mt-4 max-w-lg rounded-2xl border border-pink/30 bg-panel/90 px-4 py-2.5 text-xs text-ink shadow-pink-glow backdrop-blur-md">
          <span className="font-bold text-pink mr-1.5">Ani:</span>
          {activeSpeech}
        </div>

        {/* Directional Audio telemetry */}
        <div className="absolute bottom-2 right-4 text-[9px] font-mono text-ink-faint">
          Spatial Panner: X:{panner.panX} Y:{panner.panY} Z:{panner.panZ} (WebAudio 3D)
        </div>
      </div>

      {/* Control Buttons & Physical Surface Anchoring */}
      <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-ink-dim">Interact:</span>
          <button
            onClick={() => handleInteract("cheer")}
            className="rounded-xl border border-line bg-panel2 px-3 py-1.5 text-xs font-semibold text-ink hover:text-pink hover:border-pink/40"
          >
            🎉 Dance
          </button>
          <button
            onClick={() => handleInteract("recommend")}
            className="rounded-xl border border-line bg-panel2 px-3 py-1.5 text-xs font-semibold text-ink hover:text-cyan hover:border-cyan/40"
          >
            🔍 Recommend
          </button>
          <button
            onClick={() => handleInteract("lore")}
            className="rounded-xl border border-line bg-panel2 px-3 py-1.5 text-xs font-semibold text-ink hover:text-white"
          >
            📖 Lore
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-ink-dim">Anchor to:</span>
          <button
            onClick={() => handleAnchorSurface("Desk")}
            className="rounded-xl bg-cyan/20 border border-cyan/40 px-3 py-1.5 text-xs font-bold text-cyan hover:bg-cyan/30"
          >
            🛋️ Desk Anchor
          </button>
          <button
            onClick={() => handleAnchorSurface("Floor")}
            className="rounded-xl bg-pink/20 border border-pink/40 px-3 py-1.5 text-xs font-bold text-pink hover:bg-pink/30"
          >
            📐 Floor Anchor
          </button>
        </div>
      </div>

      {/* Active Anchors List */}
      {anchors.length > 0 && (
        <div className="relative z-10 mt-5 border-t border-line pt-4">
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-dim font-bold block mb-2">
            Persisted Physical Anchors ({anchors.length})
          </span>
          <div className="flex flex-wrap gap-2">
            {anchors.map((a) => (
              <div
                key={a.id}
                className="flex items-center gap-2 rounded-lg border border-line bg-void/80 px-2.5 py-1 text-[11px] font-mono text-ink-dim"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-cyan" />
                <span>{a.room_label}</span>
                <span className="text-ink-faint">
                  ({a.anchor_transform.position.join(", ")})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
