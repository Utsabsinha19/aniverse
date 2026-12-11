import { Metadata } from "next";
import VtuberAvatarCanvas from "@/components/features/vtuber/VtuberAvatarCanvas";
import EmotionAdaptationLayer from "@/components/features/biometric/EmotionAdaptationLayer";
import DubbingTimelineEditor from "@/components/features/studio/DubbingTimelineEditor";
import { getLiveVtuberStreams } from "@/core/clients/vtuber";
import { getUser } from "@/core/clients/supabase-server";

export const metadata: Metadata = {
  title: "AniStreamer AI • Live VTuber & Real-Time Avatar Animator",
  description:
    "Zero-latency audio-driven anime VTuber avatar animation, chat sentiment reactive gestures, and live broadcast studio on AniVerse V18.",
};

export default async function VtuberPage() {
  const user = await getUser();
  const userId = user?.id || "usr-demo-01";
  const streams = await getLiveVtuberStreams(userId);
  const activeStream = streams[0];

  return (
    <main className="min-h-screen bg-void text-ink pb-20 pt-8">
      <div className="container-page space-y-10">
        {/* Banner */}
        <div className="relative rounded-3xl border border-line bg-gradient-to-r from-void via-panel/80 to-void p-8 backdrop-blur-xl overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-1/3 h-64 w-64 bg-pink/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-pink/30 bg-pink/10 px-3 py-1 text-xs font-mono font-bold text-pink mb-4">
              <span>✦</span> ANIVERSE V18 • ANISTREAMER AI
            </div>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
              AI VTuber Studio & Live Anime Animator
            </h1>
            <p className="mt-3 text-sm md:text-base text-ink-dim leading-relaxed">
              Broadcast as an animated 2D/3D anime avatar with zero-latency voice tracking, chat-triggered gestures, biometric emotion adaptation, and automated multi-stem localization.
            </p>
          </div>
        </div>

        {/* Live VTuber Avatar Canvas */}
        <section aria-label="Live VTuber Studio Canvas">
          <VtuberAvatarCanvas initialStream={activeStream} />
        </section>

        {/* Biometric Emotion Adaptation & Multi-Stem Dubbing Studio */}
        <section className="grid grid-cols-1 gap-8">
          <EmotionAdaptationLayer />
          <DubbingTimelineEditor />
        </section>
      </div>
    </main>
  );
}
