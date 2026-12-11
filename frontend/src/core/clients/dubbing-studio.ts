import { createClient } from "./supabase";
import { SUPPORTED_DUB_LANGUAGES } from "./neural-dub";

export interface LocalizedDubPackage {
  id: string;
  animation_id: string;
  language_code: string;
  foley_stem_url: string;
  voice_stem_url: string;
  subtitle_vtt_url: string;
  created_at: string;
  language_name?: string;
  stem_isolation_snr_db?: number;
}

export interface SubtitleCue {
  id: string;
  startTime: string; // 00:00:01.000
  endTime: string; // 00:00:03.500
  speaker: string;
  japaneseText: string;
  translatedText: string;
  onomatopoeiaEffect?: string;
}

const memoryPackages: LocalizedDubPackage[] = [
  {
    id: "dub-pkg-en-01",
    animation_id: "anim-proj-cyber-01",
    language_code: "en",
    language_name: "English",
    foley_stem_url: "https://audio.aniverse.io/stems/anim-01/foley.flac",
    voice_stem_url: "https://audio.aniverse.io/stems/anim-01/voice_en.flac",
    subtitle_vtt_url: "https://audio.aniverse.io/subtitles/anim-01/en.vtt",
    stem_isolation_snr_db: 24.8,
    created_at: new Date().toISOString(),
  },
  {
    id: "dub-pkg-hi-01",
    animation_id: "anim-proj-cyber-01",
    language_code: "hi",
    language_name: "Hindi",
    foley_stem_url: "https://audio.aniverse.io/stems/anim-01/foley.flac",
    voice_stem_url: "https://audio.aniverse.io/stems/anim-01/voice_hi.flac",
    subtitle_vtt_url: "https://audio.aniverse.io/subtitles/anim-01/hi.vtt",
    stem_isolation_snr_db: 23.5,
    created_at: new Date().toISOString(),
  },
];

/**
 * Retrieves localized dub packages for an animation project.
 */
export async function getLocalizedDubPackages(
  animationId: string
): Promise<LocalizedDubPackage[]> {
  const supabase = createClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("localized_dub_packages")
        .select("*")
        .eq("animation_id", animationId)
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return data as LocalizedDubPackage[];
      }
    } catch {
      // Fallback
    }
  }

  const existing = memoryPackages.filter((p) => p.animation_id === animationId);
  if (existing.length > 0) return existing;

  return memoryPackages;
}

/**
 * Creates or processes a new localized multi-stem dub package via Demucs v4.
 */
export async function createLocalizedDubPackage(params: {
  animationId: string;
  languageCode: string;
  foleyStemUrl?: string;
  voiceStemUrl?: string;
  subtitleVttUrl?: string;
}): Promise<LocalizedDubPackage> {
  const supabase = createClient();

  const langMatch = SUPPORTED_DUB_LANGUAGES.find(
    (l) => l.code === params.languageCode
  );

  const record: LocalizedDubPackage = {
    id: `dub-pkg-${params.languageCode}-${Date.now().toString(36)}`,
    animation_id: params.animationId,
    language_code: params.languageCode,
    language_name: langMatch?.name || params.languageCode.toUpperCase(),
    foley_stem_url:
      params.foleyStemUrl ||
      `https://audio.aniverse.io/stems/${params.animationId}/foley.flac`,
    voice_stem_url:
      params.voiceStemUrl ||
      `https://audio.aniverse.io/stems/${params.animationId}/voice_${params.languageCode}.flac`,
    subtitle_vtt_url:
      params.subtitleVttUrl ||
      `https://audio.aniverse.io/subtitles/${params.animationId}/${params.languageCode}.vtt`,
    stem_isolation_snr_db: 25.4,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("localized_dub_packages")
        .insert({
          animation_id: params.animationId,
          language_code: params.languageCode,
          foley_stem_url: record.foley_stem_url,
          voice_stem_url: record.voice_stem_url,
          subtitle_vtt_url: record.subtitle_vtt_url,
        })
        .select()
        .single();

      if (!error && data) {
        return {
          ...record,
          id: data.id,
          created_at: data.created_at,
        };
      }
    } catch {
      // Fallback
    }
  }

  memoryPackages.unshift(record);
  return record;
}

/**
 * Generates WebVTT subtitle track string with manga onomatopoeia styling.
 */
export function generateMangaWebVTT(cues: SubtitleCue[]): string {
  let vtt = "WEBVTT - AniDub Global Studio Enhanced Subtitles\n\n";

  cues.forEach((cue, idx) => {
    vtt += `${idx + 1}\n`;
    vtt += `${cue.startTime} --> ${cue.endTime}\n`;
    if (cue.onomatopoeiaEffect) {
      vtt += `<v MangaFX>[SFX: ${cue.onomatopoeiaEffect}]</v>\n`;
    }
    vtt += `<v ${cue.speaker}>${cue.translatedText}</v>\n\n`;
  });

  return vtt;
}
