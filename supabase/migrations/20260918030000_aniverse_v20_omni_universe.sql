-- ==============================================================================
-- AniVerse V20.0 — Neuromorphic AI Sentience & Omni-Universe Media Platform
--                 (Tables 69 - 72 + Blueprint 1 Function + 100% RLS)
-- ==============================================================================

-- 69. Character Sentience States Table (Neuromorphic Memory Graph)
CREATE TABLE IF NOT EXISTS public.character_sentience_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID REFERENCES public.manga_characters(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  emotional_vector JSONB NOT NULL,
  episodic_memory_graph JSONB NOT NULL,
  relationship_level INT DEFAULT 1,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(character_id, user_id)
);

-- 70. Neural Render Caches Table (Sub-10ms Ray-Traced NeRF Shaders)
CREATE TABLE IF NOT EXISTS public.neural_render_caches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scene_id UUID REFERENCES public.holodeck_volumetric_scenes(id) ON DELETE CASCADE,
  shader_binary_url TEXT NOT NULL,
  gpu_architecture TEXT NOT NULL,
  render_latency_ms NUMERIC(5,2) DEFAULT 8.50,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 71. Universal Media Outputs Table (Cross-Platform Transcoding)
CREATE TABLE IF NOT EXISTS public.universal_media_outputs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  format_type TEXT NOT NULL CHECK (format_type IN ('MANGA_PDF', 'VERTICAL_VIDEO_9_16', 'WEBXR_HOLODECK', 'AUDIO_LIGHT_NOVEL')),
  asset_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 72. ZK IP Exchanges Table (Fractional IP Licensing Ledger)
CREATE TABLE IF NOT EXISTS public.zk_ip_exchanges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  investor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  fractional_shares_percentage NUMERIC(5,2) NOT NULL,
  zk_ownership_proof TEXT NOT NULL UNIQUE,
  share_price_usd NUMERIC(10,2) DEFAULT 10.00,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- Blueprint 1: PL/pgSQL Sentience Memory State Function
-- ==============================================================================

CREATE OR REPLACE FUNCTION update_character_sentience_state(
  p_character_id UUID,
  p_user_id UUID,
  p_interaction_event JSONB,
  p_emotional_delta JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
AS $$
DECLARE
  v_current_state RECORD;
  v_updated_memory JSONB;
BEGIN
  -- Fetch existing sentience state
  SELECT * INTO v_current_state
  FROM public.character_sentience_states
  WHERE character_id = p_character_id AND user_id = p_user_id;

  IF NOT FOUND THEN
    INSERT INTO public.character_sentience_states (
      character_id,
      user_id,
      emotional_vector,
      episodic_memory_graph,
      relationship_level
    ) VALUES (
      p_character_id,
      p_user_id,
      p_emotional_delta,
      jsonb_build_array(p_interaction_event),
      1
    );
    RETURN p_emotional_delta;
  ELSE
    v_updated_memory := v_current_state.episodic_memory_graph || p_interaction_event;
    UPDATE public.character_sentience_states
    SET
      emotional_vector = p_emotional_delta,
      episodic_memory_graph = v_updated_memory,
      relationship_level = v_current_state.relationship_level + 1,
      updated_at = NOW()
    WHERE character_id = p_character_id AND user_id = p_user_id;

    RETURN p_emotional_delta;
  END IF;
END;
$$;

-- ==============================================================================
-- Row Level Security (RLS) Policies (Tables 69 - 72)
-- ==============================================================================

ALTER TABLE public.character_sentience_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.neural_render_caches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.universal_media_outputs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zk_ip_exchanges ENABLE ROW LEVEL SECURITY;

-- 69. Character Sentience States: User manages own interaction state
DROP POLICY IF EXISTS "Users manage own sentience state" ON public.character_sentience_states;
CREATE POLICY "Users manage own sentience state" ON public.character_sentience_states
  FOR ALL USING (auth.uid() = user_id);

-- 70. Neural Render Caches: Public readable, authenticated inserts
DROP POLICY IF EXISTS "Neural render caches public read" ON public.neural_render_caches;
CREATE POLICY "Neural render caches public read" ON public.neural_render_caches
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Auth users create neural caches" ON public.neural_render_caches;
CREATE POLICY "Auth users create neural caches" ON public.neural_render_caches
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 71. Universal Media Outputs: Public read, Project owner manage
DROP POLICY IF EXISTS "Public universal media read" ON public.universal_media_outputs;
CREATE POLICY "Public universal media read" ON public.universal_media_outputs
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Project owners manage media outputs" ON public.universal_media_outputs;
CREATE POLICY "Project owners manage media outputs" ON public.universal_media_outputs
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.manga_projects WHERE id = universal_media_outputs.project_id AND user_id = auth.uid())
  );

-- 72. ZK IP Exchanges: Public read, Investors manage own exchanges
DROP POLICY IF EXISTS "ZK IP exchanges public read" ON public.zk_ip_exchanges;
CREATE POLICY "ZK IP exchanges public read" ON public.zk_ip_exchanges
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Investors manage zk ip exchanges" ON public.zk_ip_exchanges;
CREATE POLICY "Investors manage zk ip exchanges" ON public.zk_ip_exchanges
  FOR ALL USING (auth.uid() = investor_id);
