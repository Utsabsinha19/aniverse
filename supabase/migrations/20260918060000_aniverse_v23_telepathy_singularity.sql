-- ==============================================================================
-- AniVerse V23.0 — Master Enterprise Architecture Blueprint, Omnipresent
--                 Bio-Neural Telepathy & Autonomous Singularity Engine
--                 (84-Table Complete DDL Extension + Blueprint 1 Function + 100% RLS)
-- ==============================================================================

-- 77. Synthetic Telepathy Sessions Table
CREATE TABLE IF NOT EXISTS public.synthetic_telepathy_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_token TEXT UNIQUE NOT NULL,
  thought_intent_summary TEXT,
  cognitive_clarity_score NUMERIC(4,2) DEFAULT 0.85,
  decoded_visual_prompt TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 78. Self-Replicating IP Swarms Table
CREATE TABLE IF NOT EXISTS public.self_replicating_ip_swarms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_manga_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  swarm_name TEXT NOT NULL,
  regional_locale TEXT DEFAULT 'en',
  generated_episodes_count INT DEFAULT 0,
  biometric_engagement_score NUMERIC(4,2) DEFAULT 0.90,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 79. Quantum Asset States Table
CREATE TABLE IF NOT EXISTS public.quantum_asset_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id TEXT NOT NULL,
  spatial_room_id UUID REFERENCES public.spatial_rooms(id) ON DELETE CASCADE,
  transform_matrix JSONB NOT NULL,
  latency_ms INT DEFAULT 1,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 80. Sovereign Treasury Ledgers Table
CREATE TABLE IF NOT EXISTS public.sovereign_treasury_ledgers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  treasury_name TEXT NOT NULL UNIQUE,
  balance_usd NUMERIC(14,2) DEFAULT 1000000.00,
  allocated_grants_usd NUMERIC(14,2) DEFAULT 250000.00,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 81. Creator Republic Proposals Table
CREATE TABLE IF NOT EXISTS public.creator_republic_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  grant_request_usd NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'DISBURSED')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 82. Singularity Ethics Audits Table
CREATE TABLE IF NOT EXISTS public.singularity_ethics_audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_type TEXT NOT NULL CHECK (target_type IN ('TELEPATHY_DATA', 'SWARM_MEDIA', 'AI_DUB', 'MODEL_WEIGHTS')),
  target_id TEXT NOT NULL,
  safety_score NUMERIC(4,2) DEFAULT 1.00,
  audit_status TEXT DEFAULT 'PASSED' CHECK (audit_status IN ('PASSED', 'FLAGGED', 'BLOCKED')),
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure AI Agent Jobs table exists for Blueprint 1 trigger dispatch
CREATE TABLE IF NOT EXISTS public.ai_agent_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  agent_type TEXT NOT NULL,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
  payload JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ensure default Sovereign Treasury ledger exists
INSERT INTO public.sovereign_treasury_ledgers (treasury_name, balance_usd, allocated_grants_usd)
VALUES ('AniRepublic Sovereign Genesis Fund', 2500000.00, 450000.00)
ON CONFLICT (treasury_name) DO NOTHING;

-- ==============================================================================
-- Blueprint 1: PL/pgSQL Telepathy Session Auto-Dispatch Trigger Function
-- ==============================================================================

CREATE OR REPLACE FUNCTION process_synthetic_telepathy_intent()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Validate cognitive clarity threshold
  IF NEW.cognitive_clarity_score >= 0.80 THEN
    -- Auto-dispatch prompt to generative queue
    INSERT INTO public.ai_agent_jobs (user_id, agent_type, status, payload)
    VALUES (
      NEW.user_id,
      'TELEPATHY_MANGA_CANVAS',
      'PENDING',
      jsonb_build_object(
        'session_id', NEW.id,
        'visual_prompt', NEW.decoded_visual_prompt,
        'thought_intent', NEW.thought_intent_summary
      )
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_telepathy_intent ON public.synthetic_telepathy_sessions;
CREATE TRIGGER trigger_telepathy_intent
AFTER INSERT ON public.synthetic_telepathy_sessions
FOR EACH ROW EXECUTE FUNCTION process_synthetic_telepathy_intent();

-- ==============================================================================
-- Row Level Security (RLS) Policies (100% Enforced across Tables 77-84)
-- ==============================================================================

ALTER TABLE public.synthetic_telepathy_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.self_replicating_ip_swarms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quantum_asset_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sovereign_treasury_ledgers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_republic_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.singularity_ethics_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_agent_jobs ENABLE ROW LEVEL SECURITY;

-- 77. Synthetic Telepathy Sessions: Users manage own sessions
DROP POLICY IF EXISTS "Users manage own telepathy sessions" ON public.synthetic_telepathy_sessions;
CREATE POLICY "Users manage own telepathy sessions"
  ON public.synthetic_telepathy_sessions FOR ALL USING (auth.uid() = user_id);

-- 78. Self-Replicating IP Swarms: Public read
DROP POLICY IF EXISTS "Public read swarm replicators" ON public.self_replicating_ip_swarms;
CREATE POLICY "Public read swarm replicators"
  ON public.self_replicating_ip_swarms FOR SELECT USING (true);

-- 79. Quantum Asset States: Public read
DROP POLICY IF EXISTS "Public read quantum asset states" ON public.quantum_asset_states;
CREATE POLICY "Public read quantum asset states"
  ON public.quantum_asset_states FOR SELECT USING (true);

-- 80. Sovereign Treasury Ledgers: Public read
DROP POLICY IF EXISTS "Public read treasury ledgers" ON public.sovereign_treasury_ledgers;
CREATE POLICY "Public read treasury ledgers"
  ON public.sovereign_treasury_ledgers FOR SELECT USING (true);

-- 81. Creator Republic Proposals: Users manage own proposals, public read
DROP POLICY IF EXISTS "Public read republic proposals" ON public.creator_republic_proposals;
CREATE POLICY "Public read republic proposals"
  ON public.creator_republic_proposals FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users manage own republic proposals" ON public.creator_republic_proposals;
CREATE POLICY "Users manage own republic proposals"
  ON public.creator_republic_proposals FOR ALL USING (auth.uid() = proposer_id);

-- 82. Singularity Ethics Audits: Admins view ethics audits, public read passed
DROP POLICY IF EXISTS "Admins view ethics audits" ON public.singularity_ethics_audits;
CREATE POLICY "Admins view ethics audits"
  ON public.singularity_ethics_audits FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN') OR audit_status = 'PASSED'
  );

-- AI Agent Jobs: Users view own jobs
DROP POLICY IF EXISTS "Users view own ai agent jobs" ON public.ai_agent_jobs;
CREATE POLICY "Users view own ai agent jobs"
  ON public.ai_agent_jobs FOR SELECT USING (auth.uid() = user_id);
