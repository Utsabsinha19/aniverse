-- ==============================================================================
-- AniVerse V10.0 — Definitive Autonomous Multi-Modal Ecosystem
--                 (Additional Tables + V10 Graph-RAG + HNSW Indices)
-- ==============================================================================

-- ============================================================
-- 1. Widget Configurations (Developer Platform)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.widget_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  widget_type TEXT NOT NULL CHECK (widget_type IN ('WATCH_CARD', 'GUILD_CARD', 'SCHEDULE_DOCK')),
  theme_variant TEXT DEFAULT 'CYBERPUNK',
  custom_css TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.widget_configurations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage widgets" ON public.widget_configurations FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 2. Community Polls (Engagement Engine)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.community_polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  options JSONB NOT NULL,
  is_closed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.community_polls ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public polls read" ON public.community_polls FOR SELECT USING (true);
CREATE POLICY "Auth users create polls" ON public.community_polls FOR INSERT WITH CHECK (auth.uid() = author_id);

-- ============================================================
-- 3. Poll Votes
-- ============================================================
CREATE TABLE IF NOT EXISTS public.poll_votes (
  poll_id UUID REFERENCES public.community_polls(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  option_index INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (poll_id, user_id)
);

ALTER TABLE public.poll_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage poll votes" ON public.poll_votes FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 4. System Health Metrics (Governance)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.system_health_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name TEXT NOT NULL,
  status TEXT NOT NULL,
  latency_ms INT,
  error_rate NUMERIC(5,2),
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.system_health_metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Health metrics restricted to ADMIN" ON public.system_health_metrics FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN')
);

-- ============================================================
-- 5. High-Performance HNSW Indices (V10 Performance)
-- ============================================================
-- HNSW Index for 1536d Synopsis Text Embeddings
CREATE INDEX IF NOT EXISTS idx_anime_synopsis_embedding_hnsw
ON public.anime USING hnsw (synopsis_embedding vector_cosine_ops);

-- HNSW Index for 512d Visual Frame Embeddings
CREATE INDEX IF NOT EXISTS idx_anime_frame_embedding_hnsw
ON public.anime_frame_embeddings USING hnsw (frame_embedding vector_cosine_ops);

-- Composite SQL Indices for High-Frequency Workloads
CREATE INDEX IF NOT EXISTS idx_user_anime_user_status ON public.user_anime(user_id, status);
CREATE INDEX IF NOT EXISTS idx_watch_history_user_watched ON public.watch_history(user_id, watched_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON public.notifications(user_id, created_at DESC) WHERE read_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_guild_messages_guild_created ON public.guild_messages(guild_id, created_at DESC);

-- ============================================================
-- 6. Updated Graph-RAG Hybrid Search (V10 Implementation)
-- ==============================================================================
CREATE OR REPLACE FUNCTION graph_rag_hybrid_anime_search(
  query_text TEXT,
  query_embedding vector(1536),
  match_count INT DEFAULT 10
)
RETURNS TABLE (
  mal_id INT,
  title TEXT,
  synopsis TEXT,
  score NUMERIC,
  relation_types TEXT[],
  combined_rank FLOAT
)
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
  RETURN QUERY
  WITH vector_matches AS (
    SELECT anime.mal_id, ROW_NUMBER() OVER (ORDER BY anime.synopsis_embedding <=> query_embedding) AS rank
    FROM public.anime
    WHERE anime.synopsis_embedding IS NOT NULL
    LIMIT 50
  ),
  text_matches AS (
    SELECT anime.mal_id, ROW_NUMBER() OVER (ORDER BY ts_rank(to_tsvector('english', anime.title || ' ' || anime.synopsis), plainto_tsquery('english', query_text)) DESC) AS rank
    FROM public.anime
    WHERE to_tsvector('english', anime.title || ' ' || anime.synopsis) @@ plainto_tsquery('english', query_text)
    LIMIT 50
  ),
  graph_expanded AS (
    SELECT
      a.mal_id,
      ARRAY_AGG(DISTINCT ar.relation_type) AS relation_types
    FROM public.anime a
    LEFT JOIN public.anime_relations ar ON a.mal_id = ar.parent_mal_id OR a.mal_id = ar.child_mal_id
    GROUP BY a.mal_id
  )
  SELECT
    a.mal_id,
    a.title,
    a.synopsis,
    a.score,
    COALESCE(g.relation_types, ARRAY[]::TEXT[]),
    COALESCE(1.0 / (60 + v.rank), 0.0) + COALESCE(1.0 / (60 + t.rank), 0.0) AS combined_rank
  FROM public.anime a
  LEFT JOIN vector_matches v ON a.mal_id = v.mal_id
  LEFT JOIN text_matches t ON a.mal_id = t.mal_id
  LEFT JOIN graph_expanded g ON a.mal_id = g.mal_id
  WHERE v.rank IS NOT NULL OR t.rank IS NOT NULL
  ORDER BY combined_rank DESC
  LIMIT match_count;
END;
$$;
