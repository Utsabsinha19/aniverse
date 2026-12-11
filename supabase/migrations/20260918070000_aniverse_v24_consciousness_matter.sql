-- ==============================================================================
-- AniVerse V24.0 — Master Enterprise Architecture Blueprint, Universal Cognitive
--                 Consciousness Grid & Spatial Multiverse Reality Engine
--                 (88-Table Complete DDL Extension + Blueprint 1 Function + 100% RLS)
-- ==============================================================================

-- 85. Omnipresent Mind Grids Table
CREATE TABLE IF NOT EXISTS public.omnipresent_mind_grids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.synthetic_telepathy_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  cognitive_sync_vector vector(512) NOT NULL,
  latency_ms NUMERIC(6,2) DEFAULT 0.85,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 86. Subatomic Matter Simulations Table
CREATE TABLE IF NOT EXISTS public.subatomic_matter_simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  particle_count INT DEFAULT 1000000,
  haptic_material_type TEXT NOT NULL,
  resistance_coef NUMERIC(4,3) DEFAULT 0.750,
  thermal_value INT DEFAULT 24,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 87. Sovereign Franchise Ledgers Table
CREATE TABLE IF NOT EXISTS public.sovereign_franchise_ledgers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  franchise_name TEXT UNIQUE NOT NULL,
  autonomous_treasury_balance NUMERIC(14,2) DEFAULT 0.00,
  total_episodes_generated INT DEFAULT 0,
  governance_state JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 88. Multi-Cosmos Identity Vaults Table
CREATE TABLE IF NOT EXISTS public.multi_cosmos_identity_vaults (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  zk_brainwave_hash TEXT NOT NULL UNIQUE,
  privacy_tier TEXT DEFAULT 'QUANTUM_ENCRYPTED',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Omnipresent Ethics Audits Table (Post-Singularity Cognitive Safety)
CREATE TABLE IF NOT EXISTS public.omnipresent_ethics_audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  audit_category TEXT NOT NULL,
  safety_score NUMERIC(4,2) DEFAULT 0.99,
  circuit_breaker_active BOOLEAN DEFAULT FALSE,
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- Blueprint 1: PL/pgSQL Function for Cognitive Sync (sync_omnipresent_mind_grid)
-- ==============================================================================

CREATE OR REPLACE FUNCTION sync_omnipresent_mind_grid(
  p_session_id UUID,
  p_user_id UUID,
  p_sync_vector vector(512),
  p_latency NUMERIC
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_grid_id UUID;
BEGIN
  INSERT INTO public.omnipresent_mind_grids (
    session_id,
    user_id,
    cognitive_sync_vector,
    latency_ms
  ) VALUES (
    p_session_id,
    p_user_id,
    p_sync_vector,
    p_latency
  )
  RETURNING id INTO v_grid_id;

  RETURN v_grid_id;
END;
$$;

-- ==============================================================================
-- Row Level Security (RLS) Policies (100% Enforced across Tables 85-88)
-- ==============================================================================

ALTER TABLE public.omnipresent_mind_grids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subatomic_matter_simulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sovereign_franchise_ledgers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.multi_cosmos_identity_vaults ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.omnipresent_ethics_audits ENABLE ROW LEVEL SECURITY;

-- 85. Omnipresent Mind Grids: Users manage own mind grids
DROP POLICY IF EXISTS "Users manage own mind grids" ON public.omnipresent_mind_grids;
CREATE POLICY "Users manage own mind grids"
  ON public.omnipresent_mind_grids FOR ALL USING (auth.uid() = user_id);

-- 86. Subatomic Matter Simulations: Public read, project owners manage
DROP POLICY IF EXISTS "Public matter simulations read" ON public.subatomic_matter_simulations;
CREATE POLICY "Public matter simulations read"
  ON public.subatomic_matter_simulations FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users manage own project matter simulations" ON public.subatomic_matter_simulations;
CREATE POLICY "Users manage own project matter simulations"
  ON public.subatomic_matter_simulations FOR ALL USING (
    EXISTS (SELECT 1 FROM public.manga_projects WHERE id = subatomic_matter_simulations.project_id AND user_id = auth.uid())
  );

-- 87. Sovereign Franchise Ledgers: Public read
DROP POLICY IF EXISTS "Public sovereign franchises read" ON public.sovereign_franchise_ledgers;
CREATE POLICY "Public sovereign franchises read"
  ON public.sovereign_franchise_ledgers FOR SELECT USING (true);

-- 88. Multi-Cosmos Identity Vaults: Users manage own vault
DROP POLICY IF EXISTS "Users manage own multi-cosmos vault" ON public.multi_cosmos_identity_vaults;
CREATE POLICY "Users manage own multi-cosmos vault"
  ON public.multi_cosmos_identity_vaults FOR ALL USING (auth.uid() = user_id);

-- Omnipresent Ethics Audits: Admins view all, public view non-sensitive
DROP POLICY IF EXISTS "Admins view omnipresent ethics audits" ON public.omnipresent_ethics_audits;
CREATE POLICY "Admins view omnipresent ethics audits"
  ON public.omnipresent_ethics_audits FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'ADMIN') OR safety_score >= 0.90
  );
