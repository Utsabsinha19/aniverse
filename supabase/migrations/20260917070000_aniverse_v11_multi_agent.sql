-- ==============================================================================
-- AniVerse V11.0 — Definitive Autonomous Multi-Modal AI Ecosystem
--                 (Additional Tables + V11 Graph-RAG + Webhook Infrastructure)
-- ==============================================================================

-- ============================================================
-- 1. Webhook Endpoints Table (Developer Gateway)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.webhook_endpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_url TEXT NOT NULL,
  secret_key TEXT NOT NULL,
  subscribed_events TEXT[] NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.webhook_endpoints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage webhook endpoints" ON public.webhook_endpoints FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 2. Webhook Deliveries Table (Event Audit Log)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.webhook_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint_id UUID NOT NULL REFERENCES public.webhook_endpoints(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  response_code INT,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'DELIVERED', 'FAILED')),
  delivered_at TIMESTAMPTZ
);

ALTER TABLE public.webhook_deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view their webhook deliveries" ON public.webhook_deliveries FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.webhook_endpoints WHERE id = webhook_deliveries.endpoint_id AND user_id = auth.uid())
);

-- ============================================================
-- 3. Watch Attestations Table (Decentralized Verification)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.watch_attestations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mal_id INT NOT NULL REFERENCES public.anime(mal_id) ON DELETE CASCADE,
  episode_number INT NOT NULL,
  attestation_hash TEXT NOT NULL UNIQUE,
  verified_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.watch_attestations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own attestations" ON public.watch_attestations FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 4. Agent Swarm Logs Table (Multi-Agent Orchestration)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.agent_swarm_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES public.ai_agent_jobs(id) ON DELETE CASCADE,
  agent_name TEXT NOT NULL,
  execution_step TEXT NOT NULL,
  tokens_used INT DEFAULT 0,
  latency_ms INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.agent_swarm_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view agent swarm logs" ON public.agent_swarm_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.ai_agent_jobs WHERE id = agent_swarm_logs.job_id AND user_id = auth.uid())
);

-- ============================================================
-- 5. Updated Graph-RAG Hybrid Search (V11 Implementation)
-- Includes Graph-Relative boosting via the child_mal_id relations.
-- ==============================================================================
CREATE OR REPLACE FUNCTION graph_rag_hybrid_anime_search_v11(
  query_text TEXT,
  query_embedding vector(1536),
  match_count INT DEFAULT 10
)
RETURNS TABLE (
  mal_id INT,
  title TEXT,
  synopsis TEXT,
  score NUMERIC,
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
  graph_relatives AS (
    SELECT ar.child_mal_id AS mal_id, 1 AS rank
    FROM public.anime_relations ar
    JOIN vector_matches vm ON ar.parent_mal_id = vm.mal_id
    WHERE vm.rank <= 5
  )
  SELECT
    a.mal_id,
    a.title,
    a.synopsis,
    a.score,
    COALESCE(1.0 / (60 + v.rank), 0.0) + COALESCE(1.0 / (60 + t.rank), 0.0) + COALESCE(0.5 / (60 + g.rank), 0.0) AS combined_rank
  FROM public.anime a
  LEFT JOIN vector_matches v ON a.mal_id = v.mal_id
  LEFT JOIN text_matches t ON a.mal_id = t.mal_id
  LEFT JOIN graph_relatives g ON a.mal_id = g.mal_id
  WHERE v.rank IS NOT NULL OR t.rank IS NOT NULL OR g.rank IS NOT NULL
  ORDER BY combined_rank DESC
  LIMIT match_count;
END;
$$;
