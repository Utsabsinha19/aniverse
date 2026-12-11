-- ==============================================================================
-- AniVerse V9.0 — Autonomous AI Ecosystem & Multi-Modal Infrastructure
--                 (Additional 8 Tables + Graph-RAG + Vision/Audio Indices)
-- ==============================================================================

-- ============================================================
-- 1. Multi-Modal Vision Table (CLIP / ResNet Embeddings)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.anime_frame_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mal_id INT NOT NULL REFERENCES public.anime(mal_id) ON DELETE CASCADE,
  episode_number INT NOT NULL,
  timestamp_seconds INT NOT NULL,
  frame_embedding vector(512) NOT NULL,
  image_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.anime_frame_embeddings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public frame embeddings read" ON public.anime_frame_embeddings FOR SELECT USING (true);

-- ============================================================
-- 2. AI Agent Background Jobs Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.ai_agent_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_type TEXT NOT NULL CHECK (job_type IN ('WEEKLY_PLANNER', 'TASTE_PREDICTION', 'RECOMMENDATION_REFRESH')),
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
  payload JSONB,
  result JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.ai_agent_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own agent jobs" ON public.ai_agent_jobs FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 3. Guild Events Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.guild_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id UUID NOT NULL REFERENCES public.guilds(id) ON DELETE CASCADE,
  mal_id INT NOT NULL REFERENCES public.anime(mal_id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED', 'LIVE', 'COMPLETED', 'CANCELLED')),
  created_by UUID REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.guild_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Guild events readable by members" ON public.guild_events FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.guild_members WHERE guild_id = guild_events.guild_id AND user_id = auth.uid())
);

-- ============================================================
-- 4. Daily Watch Telemetry Table (Taste Vector Drift)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_watch_stats_daily (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  stat_date DATE NOT NULL,
  episodes_watched INT DEFAULT 0,
  minutes_watched INT DEFAULT 0,
  top_genre TEXT,
  PRIMARY KEY (user_id, stat_date)
);

ALTER TABLE public.user_watch_stats_daily ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own daily stats" ON public.user_watch_stats_daily FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 5. Audio Fingerprints Table (Acoustic Discovery)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.audio_fingerprints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mal_id INT NOT NULL REFERENCES public.anime(mal_id) ON DELETE CASCADE,
  track_type TEXT NOT NULL CHECK (track_type IN ('OP', 'ED', 'OST')),
  track_title TEXT NOT NULL,
  audio_vector vector(256) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.audio_fingerprints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public audio fingerprints read" ON public.audio_fingerprints FOR SELECT USING (true);

-- ============================================================
-- 6. External Sync Audit Logs (Two-Way Sync)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.external_sync_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('MAL', 'ANILIST', 'KITSU')),
  status TEXT NOT NULL CHECK (status IN ('SUCCESS', 'PARTIAL', 'FAILED')),
  items_synced INT DEFAULT 0,
  details JSONB,
  synced_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.external_sync_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own sync logs" ON public.external_sync_logs FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 7. Streaming Sources Table (Availability Engine)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.streaming_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mal_id INT NOT NULL REFERENCES public.anime(mal_id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('CRUNCHYROLL', 'NETFLIX', 'HULU', 'HIDIVE', 'PRIME')),
  url TEXT NOT NULL,
  geo_regions TEXT[] DEFAULT ARRAY['US', 'GLOBAL'],
  is_dubbed BOOLEAN DEFAULT FALSE,
  is_subbed BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(mal_id, platform)
);

ALTER TABLE public.streaming_sources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public streaming sources read" ON public.streaming_sources FOR SELECT USING (true);

-- ============================================================
-- 8. Guild Tournaments Table (Bracket Battles)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.guild_tournaments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id UUID NOT NULL REFERENCES public.guilds(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT DEFAULT 'UPCOMING' CHECK (status IN ('UPCOMING', 'ACTIVE', 'COMPLETED')),
  bracket_data JSONB NOT NULL,
  winner_mal_id INT REFERENCES public.anime(mal_id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.guild_tournaments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Guild tournaments readable by members" ON public.guild_tournaments FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.guild_members WHERE guild_id = guild_tournaments.guild_id AND user_id = auth.uid())
);

-- ============================================================
-- 9. Update Notifications Constraint (Add GUILD_EVENT)
-- ============================================================
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'notifications'
      AND constraint_name = 'notifications_type_check'
      AND table_schema = 'public'
  ) THEN
    ALTER TABLE public.notifications
      DROP CONSTRAINT IF EXISTS notifications_type_check;
  END IF;

  ALTER TABLE public.notifications
    ADD CONSTRAINT notifications_type_check
    CHECK (type IN ('NEW_EPISODE', 'COMMUNITY_REPLY', 'SYSTEM_ALERT', 'GUILD_INVITE', 'GUILD_EVENT'));
EXCEPTION
  WHEN others THEN
    NULL;
END;
$$;
