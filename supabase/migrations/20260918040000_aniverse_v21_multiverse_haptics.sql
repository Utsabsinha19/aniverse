-- ==============================================================================
-- AniVerse V21.0 — Autonomous Infinite Multiverse & Bio-Digital Neural Ecosystem
--                 (Tables 73 - 76 + Blueprint 1 Function + 100% RLS)
-- ==============================================================================

-- 73. Multiverse Timelines Table (AniMultiverse AI Dynamic Timelines)
CREATE TABLE IF NOT EXISTS public.multiverse_timelines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  timeline_title TEXT NOT NULL,
  entropy_score NUMERIC(5,2) DEFAULT 0.0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 74. Timeline Branch Events Table (Temporal Divergence Points)
CREATE TABLE IF NOT EXISTS public.timeline_branch_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timeline_id UUID REFERENCES public.multiverse_timelines(id) ON DELETE CASCADE,
  branch_point_panel INT NOT NULL,
  divergence_reason TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 75. Haptic Telemetry Streams Table (AniTouch Haptics Tactile Patterns)
CREATE TABLE IF NOT EXISTS public.haptic_telemetry_streams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  tactile_pattern_code TEXT NOT NULL,
  intensity_level NUMERIC(3,2) DEFAULT 1.0,
  duration_ms INT DEFAULT 150,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 76. Sovereign Co-Op Tokens Table (AniSovereign Token Staking Ledger)
CREATE TABLE IF NOT EXISTS public.sovereign_coop_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  token_balance NUMERIC(18,4) DEFAULT 0,
  staked_amount NUMERIC(18,4) DEFAULT 0,
  reward_yield_apr NUMERIC(5,2) DEFAULT 14.50,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ==============================================================================
-- Blueprint 1: PL/pgSQL Multiverse Entropy Calculation Stored Procedure
-- ==============================================================================

CREATE OR REPLACE FUNCTION calculate_multiverse_entropy(
  target_project_id UUID
)
RETURNS NUMERIC
LANGUAGE plpgsql
AS $$
DECLARE
  branch_count INT;
  calculated_entropy NUMERIC;
BEGIN
  SELECT COUNT(*) INTO branch_count
  FROM public.multiverse_timelines
  WHERE project_id = target_project_id;

  IF branch_count = 0 THEN
    RETURN 0.0;
  END IF;

  calculated_entropy := LN(branch_count + 1) * 1.442695;
  
  UPDATE public.multiverse_timelines
  SET entropy_score = calculated_entropy
  WHERE project_id = target_project_id;

  RETURN calculated_entropy;
END;
$$;

-- ==============================================================================
-- Row Level Security (RLS) Policies (Tables 73 - 76)
-- ==============================================================================

ALTER TABLE public.multiverse_timelines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_branch_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.haptic_telemetry_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sovereign_coop_tokens ENABLE ROW LEVEL SECURITY;

-- 73. Multiverse Timelines: Public read, Project owner manage
DROP POLICY IF EXISTS "Public multiverse timelines read" ON public.multiverse_timelines;
CREATE POLICY "Public multiverse timelines read" ON public.multiverse_timelines
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users manage own timelines" ON public.multiverse_timelines;
CREATE POLICY "Users manage own timelines" ON public.multiverse_timelines
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.manga_projects WHERE id = multiverse_timelines.project_id AND user_id = auth.uid())
  );

-- 74. Timeline Branch Events: Public read, Project owner manage
DROP POLICY IF EXISTS "Public timeline branch events read" ON public.timeline_branch_events;
CREATE POLICY "Public timeline branch events read" ON public.timeline_branch_events
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users manage timeline branch events" ON public.timeline_branch_events;
CREATE POLICY "Users manage timeline branch events" ON public.timeline_branch_events
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.multiverse_timelines t
      JOIN public.manga_projects p ON p.id = t.project_id
      WHERE t.id = timeline_branch_events.timeline_id AND p.user_id = auth.uid()
    )
  );

-- 75. Haptic Telemetry Streams: User manage own streams
DROP POLICY IF EXISTS "Users manage own haptic streams" ON public.haptic_telemetry_streams;
CREATE POLICY "Users manage own haptic streams" ON public.haptic_telemetry_streams
  FOR ALL USING (auth.uid() = user_id);

-- 76. Sovereign Co-Op Tokens: User manage own token stake
DROP POLICY IF EXISTS "Users manage own sovereign tokens" ON public.sovereign_coop_tokens;
CREATE POLICY "Users manage own sovereign tokens" ON public.sovereign_coop_tokens
  FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Public read sovereign token leaderboard" ON public.sovereign_coop_tokens;
CREATE POLICY "Public read sovereign token leaderboard" ON public.sovereign_coop_tokens
  FOR SELECT USING (true);
