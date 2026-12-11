import { Metadata } from "next";
import SplatViewerCanvas from "@/components/features/spatial/SplatViewerCanvas";
import { getSpatialWorldSplats } from "@/core/clients/gaussian-splat";

export const metadata: Metadata = {
  title: "AniWorld Engine • 3D Gaussian Splatting & NeRF Worlds",
  description:
    "Explore manga panels and anime scenes reconstructed as interactive 3D WebXR environments powered by 3D Gaussian Splatting and WebGPU on AniVerse V18.",
};

export default async function SpatialWorldPage() {
  const splats = await getSpatialWorldSplats();
  const primarySplat = splats[0];

  return (
    <main className="min-h-screen bg-void text-ink pb-20 pt-8">
      <div className="container-page space-y-8">
        {/* Intro Header */}
        <div className="relative rounded-3xl border border-line bg-gradient-to-r from-void via-panel/80 to-void p-8 backdrop-blur-xl overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-1/4 h-64 w-64 bg-cyan/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 h-64 w-64 bg-pink/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 text-xs font-mono font-bold text-cyan mb-4">
              <span>✦</span> ANIVERSE V18 • ANIWORLD ENGINE
            </div>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
              3D Gaussian Splatting & Neural World Engine
            </h1>
            <p className="mt-3 text-sm md:text-base text-ink-dim leading-relaxed">
              Step inside 2D manga panels. Explorable in-browser via real-time WebGPU Gaussian Splatting shaders with 60 FPS full 360° parallax, dynamic camera paths, and WebXR headset compatibility.
            </p>
          </div>
        </div>

        {/* Primary WebGPU 3D Splat Viewer */}
        {primarySplat && (
          <section aria-label="3D Gaussian Splat Viewer">
            <SplatViewerCanvas splat={primarySplat} />
          </section>
        )}

        {/* Explore More Reconstructed Worlds Grid */}
        <section className="space-y-4">
          <h3 className="font-display text-lg font-bold text-white">
            Available Neural Metaverse Worlds ({splats.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {splats.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-line bg-panel/60 p-5 backdrop-blur-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span className="font-bold text-cyan">{s.environment_theme}</span>
                    <span className="text-ink-dim">
                      {(s.point_count || 500000).toLocaleString()} Points
                    </span>
                  </div>
                  <h4 className="font-display text-base font-bold text-white mb-1">
                    {s.id.replace("splat-", "World: ").toUpperCase()}
                  </h4>
                  <p className="text-xs text-ink-dim font-mono">
                    Manga Panel Source ID: {s.manga_panel_id}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line/50 pt-3 text-xs font-mono">
                  <span className="text-ink-faint">
                    PLY Stream: {s.splat_ply_url.split("/").pop()}
                  </span>
                  <span className="text-pink font-bold">WebGPU Ready ✓</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
