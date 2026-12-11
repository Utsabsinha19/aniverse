-- ==============================================================================
-- AniVerse V12.0 — Generative Manga Studio Infrastructure
--                 (Additional Tables for ML Manga Pipeline)
-- ==============================================================================

-- ============================================================
-- 1. Manga Projects Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.manga_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  genre TEXT NOT NULL,
  logline TEXT,
  target_pages INT DEFAULT 12,
  style_preset TEXT DEFAULT 'SHONEN_INK' CHECK (style_preset IN ('SHONEN_INK', 'SHOJO_SOFT', 'SEINEN_DARK', 'CYBERPUNK_LINEART')),
  status TEXT DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'SCRIPTING', 'RENDERING', 'COMPLETED', 'PUBLISHED')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.manga_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own manga projects" ON public.manga_projects
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 2. Manga Characters Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.manga_characters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'PROTAGONIST' CHECK (role IN ('PROTAGONIST', 'ANTAGONIST', 'SUPPORTING', 'EXTRA')),
  visual_description TEXT NOT NULL,
  reference_image_url TEXT,
  ip_adapter_embedding BYTEA,
  lora_weights_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.manga_characters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own project characters" ON public.manga_characters
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.manga_projects WHERE id = manga_characters.project_id AND user_id = auth.uid())
  );

-- ============================================================
-- 3. Manga Scripts Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.manga_scripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  chapter_number INT DEFAULT 1,
  title TEXT NOT NULL,
  script_json JSONB NOT NULL,
  generation_model TEXT DEFAULT 'gpt-4o-mini',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.manga_scripts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own project scripts" ON public.manga_scripts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.manga_projects WHERE id = manga_scripts.project_id AND user_id = auth.uid())
  );

-- ============================================================
-- 4. Manga Panels Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.manga_panels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  page_number INT NOT NULL,
  panel_number INT NOT NULL,
  bounding_box JSONB NOT NULL,
  visual_prompt TEXT NOT NULL,
  generated_sketch_url TEXT,
  final_panel_url TEXT,
  render_status TEXT DEFAULT 'PENDING' CHECK (render_status IN ('PENDING', 'RENDERING', 'COMPLETED', 'FAILED')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, page_number, panel_number)
);

ALTER TABLE public.manga_panels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own project panels" ON public.manga_panels
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.manga_projects WHERE id = manga_panels.project_id AND user_id = auth.uid())
  );

-- ============================================================
-- 5. Update Profiles Role check
-- ============================================================
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('USER', 'CREATOR', 'MODERATOR', 'ADMIN'));
