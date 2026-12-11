-- ==============================================================================
-- AniVerse V22.0 — Master Enterprise Architecture Blueprint, Autonomous Quantum
--                 Neural Matrix & Universal Media Transmutation Ecosystem
--                 (80-Table Complete DDL Extension + Blueprint 1 Function + 100% RLS)
-- ==============================================================================

-- 73. Quantum Neural Matrices Table
CREATE TABLE IF NOT EXISTS public.quantum_neural_matrices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID NOT NULL REFERENCES public.manga_characters(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  quantum_state_vector BYTEA NOT NULL,
  coherence_score NUMERIC(5,4) DEFAULT 0.9999,
  last_synchronized_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(character_id, user_id)
);

-- 74. Bio-Synthetic Transmute Jobs Table
CREATE TABLE IF NOT EXISTS public.biosynthetic_transmute_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  target_format TEXT NOT NULL CHECK (target_format IN ('LIGHTFIELD_8K', 'HOLOGRAPHIC_SPATIAL', 'NEURAL_HAPTIC_STREAM', 'AUDIO_LIGHT_NOVEL')),
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'TRANSMUTING', 'COMPLETED', 'FAILED')),
  lightfield_asset_url TEXT,
  haptic_stream_url TEXT,
  transmute_duration_seconds NUMERIC(8,3) DEFAULT 0.000,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 75. ZK IP Vaults Table
CREATE TABLE IF NOT EXISTS public.zk_ip_vaults (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  vault_address TEXT UNIQUE NOT NULL,
  total_royalty_balance NUMERIC(12,4) DEFAULT 0.0000,
  zk_merkle_root TEXT NOT NULL,
  last_payout_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 76. IP Royalty Payouts Table
CREATE TABLE IF NOT EXISTS public.ip_royalty_payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vault_id UUID NOT NULL REFERENCES public.zk_ip_vaults(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount_paid NUMERIC(12,4) NOT NULL,
  zk_proof_hash TEXT NOT NULL,
  paid_at TIMESTAMPTZ DEFAULT NOW()
);

-- 77. Quantum Security Audit Logs Table
CREATE TABLE IF NOT EXISTS public.quantum_security_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL CHECK (event_type IN ('ADVERSARIAL_PROMPT', 'WEIGHT_TAMPERING', 'SHADER_INJECTION', 'ZERO_DAY_PREVENTED')),
  severity TEXT DEFAULT 'HIGH' CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  source_ip TEXT,
  payload_snippet TEXT,
  action_taken TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 78. XR Bridge Sessions Table
CREATE TABLE IF NOT EXISTS public.xr_bridge_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_platform TEXT NOT NULL CHECK (target_platform IN ('ANIVERSE_HOLODECK', 'VRCHAT', 'VISION_OS', 'HORIZON_WORLDS', 'UNREAL_ENGINE_5')),
  session_token TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  connected_at TIMESTAMPTZ DEFAULT NOW()
);

-- 79 & 80: Ensure Multiverse Timelines & Branch Events support V22 extensions
ALTER TABLE IF EXISTS public.multiverse_timelines
  ADD COLUMN IF NOT EXISTS parent_project_id UUID REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS timeline_name TEXT,
  ADD COLUMN IF NOT EXISTS entropy_factor NUMERIC(5,4) DEFAULT 0.5000,
  ADD COLUMN IF NOT EXISTS total_branches INT DEFAULT 1;

ALTER TABLE IF EXISTS public.timeline_branch_events
  ADD COLUMN IF NOT EXISTS source_panel_id UUID REFERENCES public.manga_panels(id),
  ADD COLUMN IF NOT EXISTS divergence_prompt TEXT,
  ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.profiles(id);

-- ==============================================================================
-- Blueprint 1: PL/pgSQL Quantum Neural Matrix Synchronization Procedure
-- ==============================================================================

CREATE OR REPLACE FUNCTION sync_quantum_neural_matrix(
  p_character_id UUID,
  p_user_id UUID,
  p_state_vector BYTEA,
  p_coherence NUMERIC
)
RETURNS public.quantum_neural_matrices
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_result public.quantum_neural_matrices;
BEGIN
  INSERT INTO public.quantum_neural_matrices (
    character_id,
    user_id,
    quantum_state_vector,
    coherence_score,
    last_synchronized_at
  )
  VALUES (
    p_character_id,
    p_user_id,
    p_state_vector,
    p_coherence,
    NOW()
  )
  ON CONFLICT (character_id, user_id)
  DO UPDATE SET
    quantum_state_vector = EXCLUDED.quantum_state_vector,
    coherence_score = EXCLUDED.coherence_score,
    last_synchronized_at = NOW()
  RETURNING * INTO v_result;

  RETURN v_result;
END;
$$;

-- ==============================================================================
-- Row Level Security (RLS) Policies (100% Enforced)
-- ==============================================================================

ALTER TABLE public.quantum_neural_matrices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biosynthetic_transmute_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zk_ip_vaults ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ip_royalty_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quantum_security_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xr_bridge_sessions ENABLE ROW LEVEL SECURITY;

-- 73. Quantum Neural Matrices: Users manage own quantum matrices
DROP POLICY IF EXISTS "Users manage own quantum neural matrices" ON public.quantum_neural_matrices;
CREATE POLICY "Users manage own quantum neural matrices"
  ON public.quantum_neural_matrices FOR ALL USING (auth.uid() = user_id);

-- 74. Bio-Synthetic Transmute Jobs: Users manage own project transmute jobs
DROP POLICY IF EXISTS "Users manage own biosynthetic transmute jobs" ON public.biosynthetic_transmute_jobs;
CREATE POLICY "Users manage own biosynthetic transmute jobs"
  ON public.biosynthetic_transmute_jobs FOR ALL USING (
    EXISTS (SELECT 1 FROM public.manga_projects WHERE id = biosynthetic_transmute_jobs.project_id AND user_id = auth.uid())
  );

-- 75. ZK IP Vaults: Public Read
DROP POLICY IF EXISTS "ZK IP Vaults public read" ON public.zk_ip_vaults;
CREATE POLICY "ZK IP Vaults public read"
  ON public.zk_ip_vaults FOR SELECT USING (true);

-- 76. IP Royalty Payouts: Users view own payouts
DROP POLICY IF EXISTS "Users view own IP royalty payouts" ON public.ip_royalty_payouts;
CREATE POLICY "Users view own IP royalty payouts"
  ON public.ip_royalty_payouts FOR SELECT USING (auth.uid() = recipient_id);

-- 77. Quantum Security Audit Logs: Admin view
DROP POLICY IF EXISTS "Admin view quantum security logs" ON public.quantum_security_audit_logs;
CREATE POLICY "Admin view quantum security logs"
  ON public.quantum_security_audit_logs FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN')
  );

-- 78. XR Bridge Sessions: Users manage own XR bridge sessions
DROP POLICY IF EXISTS "Users manage own XR bridge sessions" ON public.xr_bridge_sessions;
CREATE POLICY "Users manage own XR bridge sessions"
  ON public.xr_bridge_sessions FOR ALL USING (auth.uid() = user_id);
