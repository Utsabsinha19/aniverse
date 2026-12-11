-- ==============================================================================
-- AniVerse V14.0 — Spatial WebXR Metaverse & Autonomous Moderation Suite
--                 (Tables 45 - 48 + Stored Procedures + RLS Policies)
-- ==============================================================================

-- 1. Ensure profiles has reputation_score
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS reputation_score INT DEFAULT 100;

-- ============================================================
-- 45. Spatial Rooms Table (WebXR Metaverse)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.spatial_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guild_id UUID REFERENCES public.guilds(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  room_template TEXT DEFAULT 'CONVENTION_HALL' CHECK (room_template IN ('CONVENTION_HALL', 'GUILD_LOUNGE', 'THEATER_SCREENING', 'MANGA_DOJO')),
  max_capacity INT DEFAULT 50,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.spatial_rooms ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public spatial rooms read" ON public.spatial_rooms;
CREATE POLICY "Public spatial rooms read" ON public.spatial_rooms
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Auth users manage spatial rooms" ON public.spatial_rooms;
CREATE POLICY "Auth users manage spatial rooms" ON public.spatial_rooms
  FOR ALL USING (auth.role() = 'authenticated');

-- ============================================================
-- 46. Spatial Avatars Table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.spatial_avatars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  model_url TEXT NOT NULL,
  unlocked_shaders TEXT[],
  position_x NUMERIC DEFAULT 0.0,
  position_y NUMERIC DEFAULT 0.0,
  position_z NUMERIC DEFAULT 0.0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

ALTER TABLE public.spatial_avatars ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Spatial avatars public read" ON public.spatial_avatars;
CREATE POLICY "Spatial avatars public read" ON public.spatial_avatars
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users manage spatial avatar" ON public.spatial_avatars;
CREATE POLICY "Users manage spatial avatar" ON public.spatial_avatars
  FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- 47. Moderation Logs Table (AniGuard AI)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.moderation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type TEXT NOT NULL CHECK (content_type IN ('COMMENT', 'REVIEW', 'GUILD_MESSAGE', 'MANGA_PANEL', 'VIDEO_FRAME')),
  target_id UUID NOT NULL,
  flagged_by TEXT DEFAULT 'ANIGUARD_AI',
  reason TEXT NOT NULL,
  toxicity_score NUMERIC(3,2),
  action_taken TEXT CHECK (action_taken IN ('AUTO_FLAGGED', 'BLOCKED', 'WARNED', 'APPROVED')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.moderation_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read moderation logs" ON public.moderation_logs;
CREATE POLICY "Admins read moderation logs" ON public.moderation_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('MODERATOR', 'ADMIN')
    )
  );

DROP POLICY IF EXISTS "System insert moderation logs" ON public.moderation_logs;
CREATE POLICY "System insert moderation logs" ON public.moderation_logs
  FOR INSERT WITH CHECK (true);

-- ============================================================
-- 48. Fan Attestations Table (AniProof Protocol)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.fan_attestations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  attestation_hash TEXT UNIQUE NOT NULL,
  zk_proof JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.fan_attestations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users view own attestations" ON public.fan_attestations;
CREATE POLICY "Users view own attestations" ON public.fan_attestations
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users create own attestations" ON public.fan_attestations;
CREATE POLICY "Users create own attestations" ON public.fan_attestations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- Stored Procedure: update_spatial_avatar_position
-- ============================================================
CREATE OR REPLACE FUNCTION update_spatial_avatar_position(
  p_user_id UUID,
  p_model_url TEXT,
  p_x NUMERIC,
  p_y NUMERIC,
  p_z NUMERIC
)
RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
  v_avatar_id UUID;
BEGIN
  INSERT INTO public.spatial_avatars (user_id, model_url, position_x, position_y, position_z, updated_at)
  VALUES (p_user_id, p_model_url, p_x, p_y, p_z, NOW())
  ON CONFLICT (user_id)
  DO UPDATE SET
    position_x = EXCLUDED.position_x,
    position_y = EXCLUDED.position_y,
    position_z = EXCLUDED.position_z,
    updated_at = NOW()
  RETURNING id INTO v_avatar_id;

  RETURN v_avatar_id;
END;
$$;

-- ============================================================
-- Stored Procedure: adjust_reputation_score
-- ============================================================
CREATE OR REPLACE FUNCTION adjust_reputation_score(
  p_user_id UUID,
  p_delta INT
)
RETURNS INT
LANGUAGE plpgsql
AS $$
DECLARE
  v_new_score INT;
BEGIN
  UPDATE public.profiles
  SET reputation_score = GREATEST(0, LEAST(100, COALESCE(reputation_score, 100) + p_delta)),
      updated_at = NOW()
  WHERE id = p_user_id
  RETURNING reputation_score INTO v_new_score;

  RETURN v_new_score;
END;
$$;
