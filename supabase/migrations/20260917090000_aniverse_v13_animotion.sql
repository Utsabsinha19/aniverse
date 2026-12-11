-- ==============================================================================
-- AniVerse V13.0 — AI Anime Video Animation & Voice Dubbing Studio Infrastructure
--                 (Tables 39 - 44 + Animation Pipeline Stored Procedure)
-- ==============================================================================

-- ============================================================
-- 39. Animation Projects Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.animation_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  manga_project_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_fps INT DEFAULT 60,
  resolution_preset TEXT DEFAULT '1080P_4K_UPSCALED',
  status TEXT DEFAULT 'QUEUED' CHECK (status IN ('QUEUED', 'ANIMATING', 'DUBBING', 'COMPOSITING', 'COMPLETED', 'FAILED')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.animation_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage animation projects" ON public.animation_projects
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 40. Character Voices Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.character_voices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID NOT NULL REFERENCES public.manga_characters(id) ON DELETE CASCADE,
  language_code TEXT DEFAULT 'ja',
  voice_model_type TEXT DEFAULT 'VITS_EMOTIONAL',
  audio_sample_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.character_voices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage character voices" ON public.character_voices
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.manga_characters mc
      JOIN public.manga_projects mp ON mc.project_id = mp.id
      WHERE mc.id = character_voices.character_id AND mp.user_id = auth.uid()
    )
  );

-- ============================================================
-- 41. Rendered Episodes Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.rendered_episodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animation_project_id UUID NOT NULL REFERENCES public.animation_projects(id) ON DELETE CASCADE,
  episode_number INT DEFAULT 1,
  duration_seconds INT NOT NULL,
  video_url TEXT NOT NULL,
  hls_manifest_url TEXT,
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.rendered_episodes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view rendered episodes" ON public.rendered_episodes
  FOR SELECT USING (true);
CREATE POLICY "Users manage own rendered episodes" ON public.rendered_episodes
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.animation_projects
      WHERE id = rendered_episodes.animation_project_id AND user_id = auth.uid()
    )
  );

-- ============================================================
-- 42. Audio Tracks Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.audio_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rendered_episode_id UUID NOT NULL REFERENCES public.rendered_episodes(id) ON DELETE CASCADE,
  track_type TEXT NOT NULL CHECK (track_type IN ('DIALOGUE', 'FOLEY_SFX', 'BACKGROUND_OST')),
  audio_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.audio_tracks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public audio tracks read" ON public.audio_tracks
  FOR SELECT USING (true);
CREATE POLICY "Users manage audio tracks" ON public.audio_tracks
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.rendered_episodes re
      JOIN public.animation_projects ap ON re.animation_project_id = ap.id
      WHERE re.id = audio_tracks.rendered_episode_id AND ap.user_id = auth.uid()
    )
  );

-- ============================================================
-- 43. Render Queue Jobs Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.render_queue_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animation_project_id UUID NOT NULL REFERENCES public.animation_projects(id) ON DELETE CASCADE,
  gpu_provider TEXT DEFAULT 'MODAL_A10G',
  status TEXT DEFAULT 'RUNNING' CHECK (status IN ('QUEUED', 'RUNNING', 'COMPLETED', 'FAILED')),
  progress_percentage INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.render_queue_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage render queue jobs" ON public.render_queue_jobs
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.animation_projects
      WHERE id = render_queue_jobs.animation_project_id AND user_id = auth.uid()
    )
  );

-- ============================================================
-- 44. Voice Clones Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.voice_clones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  voice_name TEXT NOT NULL,
  embedding_vector BYTEA NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.voice_clones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage voice clones" ON public.voice_clones
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- Blueprint 1: Stored Procedure render_animation_job_pipeline
-- ============================================================
CREATE OR REPLACE FUNCTION render_animation_job_pipeline(
  p_manga_project_id UUID,
  p_user_id UUID,
  p_target_fps INT DEFAULT 60
)
RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
  v_animation_id UUID;
BEGIN
  -- Verify ownership
  IF NOT EXISTS (SELECT 1 FROM public.manga_projects WHERE id = p_manga_project_id AND user_id = p_user_id) THEN
    RAISE EXCEPTION 'Unauthorized: Manga project does not belong to user';
  END IF;

  -- Create animation project record
  INSERT INTO public.animation_projects (manga_project_id, user_id, target_fps, status)
  VALUES (p_manga_project_id, p_user_id, p_target_fps, 'QUEUED')
  RETURNING id INTO v_animation_id;

  -- Create initial render queue job
  INSERT INTO public.render_queue_jobs (animation_project_id, gpu_provider, status, progress_percentage)
  VALUES (v_animation_id, 'MODAL_A10G', 'RUNNING', 5);

  RETURN v_animation_id;
END;
$$;
