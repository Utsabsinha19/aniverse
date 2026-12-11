-- ==============================================================================
-- AniVerse V15.0 — Neon Auth Telemetry, Page Viewing Time & Plan Tracking
-- ==============================================================================

-- 1. Profiles Subscription Plan & Total Viewing Time
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS plan_tier TEXT DEFAULT 'FREE' CHECK (plan_tier IN ('FREE', 'OTAKU_PRO', 'KAIJU_ELITE', 'STUDIO_CREATOR')),
  ADD COLUMN IF NOT EXISTS plan_status TEXT DEFAULT 'ACTIVE' CHECK (plan_status IN ('ACTIVE', 'TRIALING', 'CANCELLED', 'PAST_DUE')),
  ADD COLUMN IF NOT EXISTS total_viewing_time_seconds BIGINT DEFAULT 0;

-- 2. User Page Views Table (Viewing Time per Page)
CREATE TABLE IF NOT EXISTS public.user_page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  page_url TEXT NOT NULL,
  page_title TEXT,
  view_duration_seconds INT DEFAULT 0,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.user_page_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own page views" ON public.user_page_views
  FOR ALL USING (auth.uid() = user_id);

-- 3. User Content Consumption Table (Anime/Manga/Spatial Consumed Content)
CREATE TABLE IF NOT EXISTS public.user_content_consumption (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL CHECK (content_type IN ('ANIME', 'MANGA', 'SPATIAL_WORLD', 'STUDIO_PROJECT')),
  content_id TEXT NOT NULL,
  content_title TEXT NOT NULL,
  episode_or_chapter_number INT DEFAULT 1,
  progress_seconds INT DEFAULT 0,
  total_duration_seconds INT DEFAULT 0,
  is_completed BOOLEAN DEFAULT FALSE,
  metadata JSONB,
  consumed_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.user_content_consumption ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own content consumption" ON public.user_content_consumption
  FOR ALL USING (auth.uid() = user_id);
