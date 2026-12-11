-- ==============================================================================
-- AniVerse V18.0 — Real-Time Neural World Engine & Singularity Ecosystem
--                 (Tables 61 - 64 + RLS Policies)
-- ==============================================================================

-- 61. Spatial World Splats Table (AniWorld Engine 3D Gaussian Splatting)
CREATE TABLE IF NOT EXISTS public.spatial_world_splats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  manga_panel_id UUID REFERENCES public.manga_panels(id) ON DELETE CASCADE,
  splat_ply_url TEXT NOT NULL,
  camera_path_json JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 62. Live VTuber Streams Table (AniStreamer AI Real-Time Avatar Animator)
CREATE TABLE IF NOT EXISTS public.live_vtuber_streams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  stream_title TEXT NOT NULL,
  active_avatar_id TEXT DEFAULT 'ANI_DEFAULT_3D',
  viewer_count INT DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW()
);

-- 63. Localized Dub Packages Table (AniDub Global Studio Multi-Stem Separation)
CREATE TABLE IF NOT EXISTS public.localized_dub_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animation_id UUID REFERENCES public.animation_projects(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL,
  foley_stem_url TEXT NOT NULL,
  voice_stem_url TEXT NOT NULL,
  subtitle_vtt_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 64. Biometric Session Logs Table (AniSense BCI Emotion Playback Adaptation)
CREATE TABLE IF NOT EXISTS public.biometric_session_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID NOT NULL,
  avg_heart_rate NUMERIC(5,2),
  focus_index NUMERIC(4,2),
  adapted_scene_params JSONB,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- Row Level Security (RLS) Policies (Tables 61 - 64)
-- ==============================================================================

ALTER TABLE public.spatial_world_splats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_vtuber_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.localized_dub_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biometric_session_logs ENABLE ROW LEVEL SECURITY;

-- 61. Spatial World Splats
DROP POLICY IF EXISTS "Spatial world splats public read" ON public.spatial_world_splats;
CREATE POLICY "Spatial world splats public read" ON public.spatial_world_splats
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Auth users create world splats" ON public.spatial_world_splats;
CREATE POLICY "Auth users create world splats" ON public.spatial_world_splats
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 62. Live VTuber Streams
DROP POLICY IF EXISTS "Public vtuber streams read" ON public.live_vtuber_streams;
CREATE POLICY "Public vtuber streams read" ON public.live_vtuber_streams
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users manage own vtuber stream" ON public.live_vtuber_streams;
CREATE POLICY "Users manage own vtuber stream" ON public.live_vtuber_streams
  FOR ALL USING (auth.uid() = user_id);

-- 63. Localized Dub Packages
DROP POLICY IF EXISTS "Public dub packages read" ON public.localized_dub_packages;
CREATE POLICY "Public dub packages read" ON public.localized_dub_packages
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Auth users create dub packages" ON public.localized_dub_packages;
CREATE POLICY "Auth users create dub packages" ON public.localized_dub_packages
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 64. Biometric Session Logs
DROP POLICY IF EXISTS "Biometric logs own access" ON public.biometric_session_logs;
CREATE POLICY "Biometric logs own access" ON public.biometric_session_logs
  FOR ALL USING (auth.uid() = user_id);
