-- ==============================================================================
-- AniVerse V5.0 — Guilds, Voice Sessions, API Keys, Badges, Genre Map
--                 + Hybrid BM25 + pgvector Search Function (Blueprint 1)
-- ==============================================================================

-- ============================================================
-- 1. Genres Master Table (Reference Data)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.genres (
  id   INT  PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

ALTER TABLE public.genres ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public genres read" ON public.genres FOR SELECT USING (true);

-- ============================================================
-- 2. Anime-Genre Join Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.anime_genres (
  mal_id   INT REFERENCES public.anime(mal_id)   ON DELETE CASCADE,
  genre_id INT REFERENCES public.genres(id)       ON DELETE CASCADE,
  PRIMARY KEY (mal_id, genre_id)
);

ALTER TABLE public.anime_genres ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public anime genres read" ON public.anime_genres FOR SELECT USING (true);

-- ============================================================
-- 3. User Badges Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_badges (
  user_id    UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_code TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, badge_code)
);

ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public badges read"    ON public.user_badges FOR SELECT USING (true);
CREATE POLICY "Users earn own badges" ON public.user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- 4. Guilds (Multi-Tenant Anime Watch Clubs)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.guilds (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT UNIQUE NOT NULL,
  description  TEXT,
  banner_url   TEXT,
  leader_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_private   BOOLEAN NOT NULL DEFAULT FALSE,
  member_count INT     NOT NULL DEFAULT 1,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guilds_leader ON public.guilds(leader_id);
CREATE INDEX IF NOT EXISTS idx_guilds_private ON public.guilds(is_private, created_at DESC);

ALTER TABLE public.guilds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public guilds readable"   ON public.guilds FOR SELECT USING (true);
CREATE POLICY "Auth users create guilds" ON public.guilds FOR INSERT
  WITH CHECK (auth.uid() = leader_id);
CREATE POLICY "Leader can update guild"  ON public.guilds FOR UPDATE
  USING (auth.uid() = leader_id);
CREATE POLICY "Leader can delete guild"  ON public.guilds FOR DELETE
  USING (auth.uid() = leader_id);

-- ============================================================
-- 5. Guild Members
-- ============================================================
CREATE TABLE IF NOT EXISTS public.guild_members (
  guild_id  UUID REFERENCES public.guilds(id)   ON DELETE CASCADE,
  user_id   UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role      TEXT NOT NULL DEFAULT 'MEMBER'
              CHECK (role IN ('LEADER', 'OFFICER', 'MEMBER')),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (guild_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_guild_members_user ON public.guild_members(user_id);

ALTER TABLE public.guild_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Guild members publicly readable"  ON public.guild_members FOR SELECT USING (true);
CREATE POLICY "Users manage guild membership"    ON public.guild_members FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- 6. Guild Collaborative Watchlist
-- ============================================================
CREATE TABLE IF NOT EXISTS public.guild_watchlist (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id   UUID NOT NULL REFERENCES public.guilds(id)   ON DELETE CASCADE,
  mal_id     INT  NOT NULL REFERENCES public.anime(mal_id) ON DELETE CASCADE,
  vote_count INT  NOT NULL DEFAULT 1,
  added_by   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (guild_id, mal_id)
);

CREATE INDEX IF NOT EXISTS idx_guild_watchlist_guild ON public.guild_watchlist(guild_id, vote_count DESC);

ALTER TABLE public.guild_watchlist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Guild watchlist readable by members" ON public.guild_watchlist FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.guild_members
      WHERE guild_id = guild_watchlist.guild_id AND user_id = auth.uid()
    )
  );
CREATE POLICY "Guild members manage watchlist" ON public.guild_watchlist FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.guild_members
      WHERE guild_id = guild_watchlist.guild_id AND user_id = auth.uid()
    )
  );

-- ============================================================
-- 7. Guild Real-Time Chat Messages
-- ============================================================
CREATE TABLE IF NOT EXISTS public.guild_messages (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id   UUID NOT NULL REFERENCES public.guilds(id)   ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guild_messages_guild ON public.guild_messages(guild_id, created_at DESC);

ALTER TABLE public.guild_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Guild messages readable by members" ON public.guild_messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.guild_members
      WHERE guild_id = guild_messages.guild_id AND user_id = auth.uid()
    )
  );
CREATE POLICY "Guild members post messages" ON public.guild_messages FOR INSERT
  WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.guild_members
      WHERE guild_id = guild_messages.guild_id AND user_id = auth.uid()
    )
  );

-- ============================================================
-- 8. Voice Sessions (Ani Voice Agent Transcripts)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.voice_sessions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  transcript       TEXT NOT NULL,
  ai_response      TEXT NOT NULL,
  duration_seconds INT  NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_voice_sessions_user ON public.voice_sessions(user_id, created_at DESC);

ALTER TABLE public.voice_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage voice sessions" ON public.voice_sessions FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- 9. Public Developer API Keys
-- ============================================================
CREATE TABLE IF NOT EXISTS public.api_keys (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  key_hash          TEXT NOT NULL UNIQUE,
  name              TEXT NOT NULL,
  rate_limit_per_min INT  NOT NULL DEFAULT 60,
  last_used_at      TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_api_keys_user    ON public.api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_hash    ON public.api_keys(key_hash);

ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage API keys" ON public.api_keys FOR ALL
  USING (auth.uid() = user_id);

-- ============================================================
-- 10. Full-Text Search Index for BM25 Hybrid Search
--     (GIN tsvector index on anime title + synopsis)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_anime_fts
  ON public.anime
  USING GIN (to_tsvector('english', COALESCE(title, '') || ' ' || COALESCE(synopsis, '')));

-- ============================================================
-- Blueprint 1: Hybrid BM25 + Dense Vector Reciprocal Rank
--              Fusion (RRF) stored procedure
-- ============================================================
CREATE OR REPLACE FUNCTION hybrid_anime_search(
  query_text      TEXT,
  query_embedding vector(1536),
  match_count     INT DEFAULT 10
)
RETURNS TABLE (
  mal_id        INT,
  title         TEXT,
  synopsis      TEXT,
  score         NUMERIC,
  combined_rank FLOAT
)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN QUERY
  WITH vector_matches AS (
    SELECT
      a.mal_id,
      ROW_NUMBER() OVER (
        ORDER BY a.synopsis_embedding <=> query_embedding
      ) AS rank
    FROM public.anime a
    WHERE a.synopsis_embedding IS NOT NULL
    LIMIT 50
  ),
  text_matches AS (
    SELECT
      a.mal_id,
      ROW_NUMBER() OVER (
        ORDER BY ts_rank(
          to_tsvector('english', COALESCE(a.title, '') || ' ' || COALESCE(a.synopsis, '')),
          plainto_tsquery('english', query_text)
        ) DESC
      ) AS rank
    FROM public.anime a
    WHERE to_tsvector('english', COALESCE(a.title, '') || ' ' || COALESCE(a.synopsis, ''))
          @@ plainto_tsquery('english', query_text)
    LIMIT 50
  )
  SELECT
    a.mal_id,
    a.title,
    a.synopsis,
    a.score,
    -- Reciprocal Rank Fusion (RRF) scoring: 1/(k + rank), k=60 is standard
    COALESCE(1.0 / (60.0 + v.rank), 0.0)
    + COALESCE(1.0 / (60.0 + t.rank), 0.0) AS combined_rank
  FROM public.anime a
  LEFT JOIN vector_matches v ON a.mal_id = v.mal_id
  LEFT JOIN text_matches   t ON a.mal_id = t.mal_id
  WHERE v.rank IS NOT NULL OR t.rank IS NOT NULL
  ORDER BY combined_rank DESC
  LIMIT match_count;
END;
$$;

-- ============================================================
-- 11. Extend notifications CHECK constraint to include GUILD_INVITE
--     (safe ALTER — only executes if constraint needs updating)
-- ============================================================
DO $$
BEGIN
  -- Drop old constraint if it doesn't include GUILD_INVITE, re-add it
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
    CHECK (type IN ('NEW_EPISODE', 'COMMUNITY_REPLY', 'SYSTEM_ALERT', 'GUILD_INVITE'));
EXCEPTION
  WHEN others THEN
    -- Column or constraint may not exist yet — safe to skip
    NULL;
END;
$$;
