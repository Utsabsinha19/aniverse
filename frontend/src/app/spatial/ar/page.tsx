import { Metadata } from "next";
import ArMascotCanvas from "@/components/features/spatial/ArMascotCanvas";
import { getSpatialAnchors } from "@/core/clients/spatial-ar";
import { getUser } from "@/core/clients/supabase-server";

export const metadata: Metadata = {
  title: "AniSpatial AR • WebXR Holograms & Wearable Companion",
  description:
    "Spatial WebAR holograms, 6DoF physical room anchors, and wearable AI mascot companion for Apple Vision Pro, Meta Quest 3, and mobile AR.",
};

export default async function SpatialArPage() {
  const user = await getUser();
  const userId = user?.id || "usr-demo-01";
  const initialAnchors = await getSpatialAnchors(userId);

  return (
    <main className="min-h-screen bg-void text-ink pb-20 pt-8">
      <div className="container-page space-y-8">
        {/* Intro Banner */}
        <div className="relative rounded-3xl border border-line bg-gradient-to-r from-void via-panel/80 to-void p-8 backdrop-blur-xl overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-1/4 h-64 w-64 bg-cyan/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 text-xs font-mono font-bold text-cyan mb-4">
              <span>✦</span> ANIVERSE V17 • ANISPATIAL AR
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black text-white tracking-tight">
              Spatial WebAR Holograms & Wearable Companion
            </h1>
            <p className="mt-3 text-sm text-ink-dim leading-relaxed">
              Anchor your AI anime companion &quot;Ani&quot; directly into your physical room using WebXR Hit-Test and WebGPU depth sensing. Experience directional 3D audio, live watch party reactions, and wearable cross-compatibility.
            </p>
          </div>
        </div>

        {/* WebAR Mascot Canvas */}
        <section aria-label="WebAR Spatial Mascot Canvas">
          <ArMascotCanvas userId={userId} initialAnchors={initialAnchors} />
        </section>
      </div>
    </main>
  );
}
