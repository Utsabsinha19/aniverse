-- ==============================================================================
-- AniVerse V17.0 — Master Enterprise Architecture & AI Showrunner Ecosystem
--                 (Tables 49 - 60 + RLS Policies + Stored Procedures)
-- ==============================================================================

-- 49. Edge Model Weights Table (AniMesh Edge Federated Learning)
CREATE TABLE IF NOT EXISTS public.edge_model_weights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_version TEXT NOT NULL,
  weights_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 50. IP Licensing Agreements Table (AniCoop Studio)
CREATE TABLE IF NOT EXISTS public.ip_licensing_agreements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  terms_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 51. Creator Royalties Table (Automated Smart Distribution)
CREATE TABLE IF NOT EXISTS public.creator_royalties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount_usd NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSED', 'FAILED')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 52. Mocap Session Logs Table (AniLive Mocap)
CREATE TABLE IF NOT EXISTS public.mocap_session_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  duration_seconds INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 53. Co-Op Branching Nodes Table (Branching Storylines)
CREATE TABLE IF NOT EXISTS public.coop_branching_nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_manga_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  forked_by_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  branch_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 54. ZK Proof Verifiers Table (Fan Attestation Verifiers)
CREATE TABLE IF NOT EXISTS public.zk_proof_verifiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  verifier_key BYTEA NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 55. Showrunner Sessions Table (AniShowrunner AI)
CREATE TABLE IF NOT EXISTS public.showrunner_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  manga_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  proposed_branch_title TEXT NOT NULL,
  script_revisions JSONB NOT NULL,
  approved_by_author BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 56. Community Feedback Signals Table (Closed-Loop Ingestion)
CREATE TABLE IF NOT EXISTS public.community_feedback_signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  manga_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  chapter_number INT NOT NULL,
  sentiment_score NUMERIC(4,2) NOT NULL,
  character_popularity JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 57. P2P Mesh Nodes Table (AniMesh P2P Video Swarm)
CREATE TABLE IF NOT EXISTS public.p2p_mesh_nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  bytes_shared BIGINT DEFAULT 0,
  active_peers INT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 58. AR Spatial Anchors Table (AniSpatial AR WebXR)
CREATE TABLE IF NOT EXISTS public.ar_spatial_anchors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  anchor_transform JSONB NOT NULL,
  room_label TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 59. Realtime Dub Streams Table (AniVoice Live Engine)
CREATE TABLE IF NOT EXISTS public.realtime_dub_streams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mal_id INT NOT NULL REFERENCES public.anime(mal_id) ON DELETE CASCADE,
  target_language TEXT NOT NULL,
  stream_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 60. Creator Co-Op Tokens Table (Decentralized Governance)
CREATE TABLE IF NOT EXISTS public.creator_coop_tokens (
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  token_balance NUMERIC(18,4) DEFAULT 0.0000,
  governance_power NUMERIC(10,2) DEFAULT 1.00,
  PRIMARY KEY (user_id)
);

-- ==============================================================================
-- Row Level Security (RLS) Policies (Tables 49 - 60)
-- ==============================================================================

ALTER TABLE public.edge_model_weights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ip_licensing_agreements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_royalties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mocap_session_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coop_branching_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zk_proof_verifiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.showrunner_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_feedback_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.p2p_mesh_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ar_spatial_anchors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.realtime_dub_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_coop_tokens ENABLE ROW LEVEL SECURITY;

-- 49. Edge Model Weights
DROP POLICY IF EXISTS "Public edge weights read" ON public.edge_model_weights;
CREATE POLICY "Public edge weights read" ON public.edge_model_weights
  FOR SELECT USING (true);

-- 50. IP Licensing Agreements
DROP POLICY IF EXISTS "Creator manage agreements" ON public.ip_licensing_agreements;
CREATE POLICY "Creator manage agreements" ON public.ip_licensing_agreements
  FOR ALL USING (auth.uid() = creator_id);

-- 51. Creator Royalties
DROP POLICY IF EXISTS "Creator read royalties" ON public.creator_royalties;
CREATE POLICY "Creator read royalties" ON public.creator_royalties
  FOR SELECT USING (auth.uid() = creator_id);

-- 52. Mocap Session Logs
DROP POLICY IF EXISTS "User mocap manage" ON public.mocap_session_logs;
CREATE POLICY "User mocap manage" ON public.mocap_session_logs
  FOR ALL USING (auth.uid() = user_id);

-- 53. Co-Op Branching Nodes
DROP POLICY IF EXISTS "Public coop branching read" ON public.coop_branching_nodes;
CREATE POLICY "Public coop branching read" ON public.coop_branching_nodes
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "User coop branching manage" ON public.coop_branching_nodes;
CREATE POLICY "User coop branching manage" ON public.coop_branching_nodes
  FOR INSERT WITH CHECK (auth.uid() = forked_by_user_id);

-- 54. ZK Proof Verifiers
DROP POLICY IF EXISTS "Public verifier read" ON public.zk_proof_verifiers;
CREATE POLICY "Public verifier read" ON public.zk_proof_verifiers
  FOR SELECT USING (true);

-- 55. Showrunner Sessions
DROP POLICY IF EXISTS "User showrunner manage" ON public.showrunner_sessions;
CREATE POLICY "User showrunner manage" ON public.showrunner_sessions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.manga_projects
      WHERE id = showrunner_sessions.manga_id AND user_id = auth.uid()
    )
  );
DROP POLICY IF EXISTS "Public showrunner read" ON public.showrunner_sessions;
CREATE POLICY "Public showrunner read" ON public.showrunner_sessions
  FOR SELECT USING (true);

-- 56. Community Feedback Signals
DROP POLICY IF EXISTS "Public feedback signals read" ON public.community_feedback_signals;
CREATE POLICY "Public feedback signals read" ON public.community_feedback_signals
  FOR SELECT USING (true);
DROP POLICY IF EXISTS "Auth insert feedback signals" ON public.community_feedback_signals;
CREATE POLICY "Auth insert feedback signals" ON public.community_feedback_signals
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 57. P2P Mesh Nodes
DROP POLICY IF EXISTS "User P2P nodes manage" ON public.p2p_mesh_nodes;
CREATE POLICY "User P2P nodes manage" ON public.p2p_mesh_nodes
  FOR ALL USING (auth.uid() = user_id);

-- 58. AR Spatial Anchors
DROP POLICY IF EXISTS "User AR anchors manage" ON public.ar_spatial_anchors;
CREATE POLICY "User AR anchors manage" ON public.ar_spatial_anchors
  FOR ALL USING (auth.uid() = user_id);

-- 59. Realtime Dub Streams
DROP POLICY IF EXISTS "Public dub streams read" ON public.realtime_dub_streams;
CREATE POLICY "Public dub streams read" ON public.realtime_dub_streams
  FOR SELECT USING (true);

-- 60. Creator Co-Op Tokens
DROP POLICY IF EXISTS "User Co-Op tokens read" ON public.creator_coop_tokens;
CREATE POLICY "User Co-Op tokens read" ON public.creator_coop_tokens
  FOR SELECT USING (true);

-- ==============================================================================
-- Blueprint 1: PL/pgSQL Function for Feedback Signal Aggregation
-- ==============================================================================
CREATE OR REPLACE FUNCTION aggregate_community_feedback_signals(
  p_manga_id UUID,
  p_chapter_number INT
)
RETURNS TABLE (
  avg_sentiment NUMERIC(4,2),
  top_requested_character TEXT,
  branch_recommendation TEXT
)
LANGUAGE plpgsql
AS $$
DECLARE
  v_sentiment NUMERIC(4,2);
  v_top_char TEXT;
BEGIN
  SELECT AVG(sentiment_score) INTO v_sentiment
  FROM public.community_feedback_signals
  WHERE manga_id = p_manga_id AND chapter_number = p_chapter_number;

  SELECT character_popularity->>'top_character' INTO v_top_char
  FROM public.community_feedback_signals
  WHERE manga_id = p_manga_id AND chapter_number = p_chapter_number
  GROUP BY character_popularity->>'top_character'
  ORDER BY COUNT(*) DESC
  LIMIT 1;

  RETURN QUERY
  SELECT
    COALESCE(v_sentiment, 0.00) AS avg_sentiment,
    COALESCE(v_top_char, 'Protagonist') AS top_requested_character,
    CASE
      WHEN v_sentiment < 2.5 THEN 'ACTION_ESCALATION_REQUIRED'
      WHEN v_sentiment > 4.2 THEN 'CHARACTER_DEEP_DIVE'
      ELSE 'CONTINUE_CANON_LINE'
    END AS branch_recommendation;
END;
$$;
