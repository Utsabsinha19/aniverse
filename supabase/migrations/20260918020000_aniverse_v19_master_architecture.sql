-- ==============================================================================
-- AniVerse V19.0 — Master Enterprise Architecture Blueprint & Holodeck Ecosystem
--                 (Tables 61 - 68 + DAO & Quantum Gateway + 100% RLS)
-- ==============================================================================

-- 61. Holodeck Volumetric Scenes Table (AniHolodeck 4K 4D-DNeRF / Volumetric Stream)
CREATE TABLE IF NOT EXISTS public.holodeck_volumetric_scenes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.manga_projects(id) ON DELETE CASCADE,
  frame_index INT NOT NULL,
  nerf_weights_url TEXT NOT NULL,
  point_cloud_data BYTEA,
  spatial_audio_emitter JSONB,
  render_fps INT DEFAULT 120,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 62. BCI Neural Streams Table (AniMind BCI Direct Zero-Latency Brainwave Telemetry)
CREATE TABLE IF NOT EXISTS public.bci_neural_streams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  valence_score NUMERIC(4,3) NOT NULL,
  cognitive_load NUMERIC(4,3) NOT NULL,
  focus_attention NUMERIC(4,3) NOT NULL,
  frequency_band_powers JSONB,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 63. Singularity Agent Tasks Table (AniSingularity Generative Multi-Agent Swarm)
CREATE TABLE IF NOT EXISTS public.singularity_agent_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  swarm_id UUID NOT NULL,
  agent_role TEXT NOT NULL,
  task_payload JSONB NOT NULL,
  execution_status TEXT DEFAULT 'PENDING' CHECK (execution_status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
  result_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 67. Compute Node Jobs Table (AniCompute Grid P2P Decentralized GPU Tasks)
CREATE TABLE IF NOT EXISTS public.compute_node_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  node_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_type TEXT DEFAULT 'GAUSSIAN_SPLAT_RENDER',
  flops_contributed NUMERIC(16,2) NOT NULL,
  credits_earned NUMERIC(10,4) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Creator DAO Proposals Table (AniDAO Governance On-Chain Story Arcs & Funds)
CREATE TABLE IF NOT EXISTS public.creator_dao_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('CANONICAL_ARC', 'TREASURY_GRANT', 'COMMUNITY_FEATURE', 'STUDIO_COOP')),
  target_project_id UUID REFERENCES public.manga_projects(id) ON DELETE SET NULL,
  quorum_threshold INT DEFAULT 50,
  status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PASSED', 'REJECTED', 'EXECUTED')),
  votes_for INT DEFAULT 0,
  votes_against INT DEFAULT 0,
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Creator DAO Votes Table
CREATE TABLE IF NOT EXISTS public.dao_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID REFERENCES public.creator_dao_proposals(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  vote_choice TEXT NOT NULL CHECK (vote_choice IN ('FOR', 'AGAINST', 'ABSTAIN')),
  voting_power NUMERIC(10,2) DEFAULT 1.00,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(proposal_id, user_id)
);

-- Quantum Webhook Keys Table (AniGateway Pro Post-Quantum Cryptography)
CREATE TABLE IF NOT EXISTS public.quantum_webhook_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  key_alias TEXT NOT NULL,
  lattice_public_key TEXT NOT NULL,
  algorithm TEXT DEFAULT 'ML-KEM-768' CHECK (algorithm IN ('ML-KEM-768', 'ML-KEM-1024', 'DILITHIUM-3')),
  rate_limit_rps INT DEFAULT 100,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- Row Level Security (RLS) Policies
-- ==============================================================================

ALTER TABLE public.holodeck_volumetric_scenes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bci_neural_streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.singularity_agent_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compute_node_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creator_dao_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dao_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quantum_webhook_keys ENABLE ROW LEVEL SECURITY;

-- Holodeck Volumetric Scenes: Public read, Authenticated manage
DROP POLICY IF EXISTS "Holodeck scenes public read" ON public.holodeck_volumetric_scenes;
CREATE POLICY "Holodeck scenes public read" ON public.holodeck_volumetric_scenes
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users manage holodeck scenes" ON public.holodeck_volumetric_scenes;
CREATE POLICY "Users manage holodeck scenes" ON public.holodeck_volumetric_scenes
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.manga_projects WHERE id = holodeck_volumetric_scenes.project_id AND user_id = auth.uid())
  );

-- BCI Neural Streams: Private to user
DROP POLICY IF EXISTS "Users manage BCI streams" ON public.bci_neural_streams;
CREATE POLICY "Users manage BCI streams" ON public.bci_neural_streams
  FOR ALL USING (auth.uid() = user_id);

-- Singularity Agent Tasks: Swarm tasks viewable/manageable by auth users
DROP POLICY IF EXISTS "Users manage singularity tasks" ON public.singularity_agent_tasks;
CREATE POLICY "Users manage singularity tasks" ON public.singularity_agent_tasks
  FOR ALL USING (auth.role() = 'authenticated');

-- Compute Node Jobs: Viewable and manageable by contributing node user
DROP POLICY IF EXISTS "Users manage compute node jobs" ON public.compute_node_jobs;
CREATE POLICY "Users manage compute node jobs" ON public.compute_node_jobs
  FOR ALL USING (auth.uid() = node_user_id);

-- DAO Proposals: Public readable, authenticated users create
DROP POLICY IF EXISTS "DAO proposals public read" ON public.creator_dao_proposals;
CREATE POLICY "DAO proposals public read" ON public.creator_dao_proposals
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Auth users create DAO proposals" ON public.creator_dao_proposals;
CREATE POLICY "Auth users create DAO proposals" ON public.creator_dao_proposals
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Proposers update own DAO proposal" ON public.creator_dao_proposals;
CREATE POLICY "Proposers update own DAO proposal" ON public.creator_dao_proposals
  FOR UPDATE USING (auth.uid() = creator_id);

-- DAO Votes: Public readable, user manages own vote
DROP POLICY IF EXISTS "DAO votes public read" ON public.dao_votes;
CREATE POLICY "DAO votes public read" ON public.dao_votes
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users cast and manage own DAO vote" ON public.dao_votes;
CREATE POLICY "Users cast and manage own DAO vote" ON public.dao_votes
  FOR ALL USING (auth.uid() = user_id);

-- Quantum Webhook Keys: User private
DROP POLICY IF EXISTS "Users manage own quantum keys" ON public.quantum_webhook_keys;
CREATE POLICY "Users manage own quantum keys" ON public.quantum_webhook_keys
  FOR ALL USING (auth.uid() = user_id);
