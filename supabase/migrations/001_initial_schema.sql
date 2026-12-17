-- ============================================================================
-- NEXTREP — Phase 1 Supabase PostgreSQL Schema & Row Level Security (RLS)
-- ============================================================================
-- Security & Privacy Design:
--   1. All player entities are linked to Supabase auth.users via UUID.
--   2. Row Level Security (RLS) is enabled on every table.
--   3. Players can only read/write their own private records (auth.uid()).
--   4. Admin access is strictly enforced in PostgreSQL via server-managed
--      staff_roles + explicit per-player admin_player_authorizations (with
--      guardian consent support for minor accounts), NEVER via frontend checks.
--   5. Minor privacy protections: minimal PII, explicit minor/guardian flags,
--      and non-discoverable profiles.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- Utility: automatic updated_at timestamp trigger
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL CHECK (char_length(trim(display_name)) BETWEEN 1 AND 80),
  age SMALLINT CHECK (age IS NULL OR (age >= 8 AND age <= 100)),
  height TEXT, -- e.g. '185 cm' or '6ft 1in'
  position TEXT CHECK (position IS NULL OR position IN ('PG', 'SG', 'SF', 'PF', 'C')),
  experience_level TEXT CHECK (experience_level IS NULL OR experience_level IN ('beginner', 'intermediate', 'advanced')),
  is_minor BOOLEAN GENERATED ALWAYS AS (COALESCE(age < 18, false)) STORED,
  guardian_consent_verified BOOLEAN NOT NULL DEFAULT FALSE,
  privacy_mode TEXT NOT NULL DEFAULT 'private' CHECK (privacy_mode IN ('private')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Staff Roles & Authorized Admin Access (Server-Managed Only — No Client Writes)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.staff_roles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'coach_reviewer')),
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  granted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.admin_player_authorizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id UUID NOT NULL REFERENCES public.staff_roles(user_id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  consent_granted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  guardian_approved BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (admin_user_id, player_id)
);

-- SECURITY DEFINER helper: prevents recursive RLS checks and cannot be forged by client
CREATE OR REPLACE FUNCTION public.is_authorized_admin_for_player(target_player_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.staff_roles sr
    JOIN public.admin_player_authorizations apa
      ON apa.admin_user_id = sr.user_id
    JOIN public.profiles p
      ON p.id = apa.player_id
    WHERE sr.user_id = auth.uid()
      AND sr.role = 'admin'
      AND apa.player_id = target_player_id
      AND apa.revoked_at IS NULL
      AND (apa.expires_at IS NULL OR apa.expires_at > NOW())
      AND (p.is_minor = FALSE OR apa.guardian_approved = TRUE)
  );
$$;

-- ----------------------------------------------------------------------------
-- 2. SEASONS (NEXTREP TRACKER)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.seasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  team_name TEXT NOT NULL CHECK (char_length(trim(team_name)) BETWEEN 1 AND 120),
  competition TEXT NOT NULL CHECK (char_length(trim(competition)) BETWEEN 1 AND 120),
  season_name TEXT NOT NULL CHECK (char_length(trim(season_name)) BETWEEN 1 AND 80),
  start_date DATE NOT NULL,
  end_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT seasons_date_order CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_seasons_player_id ON public.seasons(player_id);
CREATE INDEX IF NOT EXISTS idx_seasons_dates ON public.seasons(player_id, start_date DESC);

CREATE TRIGGER trg_seasons_updated_at
  BEFORE UPDATE ON public.seasons
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. GAMES (NEXTREP TRACKER)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  season_id UUID REFERENCES public.seasons(id) ON DELETE SET NULL,
  opponent TEXT NOT NULL CHECK (char_length(trim(opponent)) BETWEEN 1 AND 120),
  game_date DATE NOT NULL,
  home_or_away TEXT NOT NULL CHECK (home_or_away IN ('home', 'away', 'neutral')),
  team_score SMALLINT CHECK (team_score IS NULL OR team_score >= 0),
  opponent_score SMALLINT CHECK (opponent_score IS NULL OR opponent_score >= 0),
  points SMALLINT NOT NULL DEFAULT 0 CHECK (points >= 0),
  rebounds SMALLINT NOT NULL DEFAULT 0 CHECK (rebounds >= 0),
  assists SMALLINT NOT NULL DEFAULT 0 CHECK (assists >= 0),
  steals SMALLINT NOT NULL DEFAULT 0 CHECK (steals >= 0),
  blocks SMALLINT NOT NULL DEFAULT 0 CHECK (blocks >= 0),
  turnovers SMALLINT NOT NULL DEFAULT 0 CHECK (turnovers >= 0),
  minutes NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (minutes >= 0 AND minutes <= 120),
  fouls SMALLINT NOT NULL DEFAULT 0 CHECK (fouls >= 0 AND fouls <= 10),
  field_goals_made SMALLINT NOT NULL DEFAULT 0 CHECK (field_goals_made >= 0),
  field_goals_attempted SMALLINT NOT NULL DEFAULT 0 CHECK (field_goals_attempted >= field_goals_made),
  three_pointers_made SMALLINT NOT NULL DEFAULT 0 CHECK (three_pointers_made >= 0),
  three_pointers_attempted SMALLINT NOT NULL DEFAULT 0 CHECK (three_pointers_attempted >= three_pointers_made),
  free_throws_made SMALLINT NOT NULL DEFAULT 0 CHECK (free_throws_made >= 0),
  free_throws_attempted SMALLINT NOT NULL DEFAULT 0 CHECK (free_throws_attempted >= free_throws_made),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_games_player_date ON public.games(player_id, game_date DESC);
CREATE INDEX IF NOT EXISTS idx_games_season_id ON public.games(season_id);

-- ----------------------------------------------------------------------------
-- 4. PROGRAMS (NEXTREP 90 & 4-Week Foundations)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  program_name TEXT NOT NULL CHECK (char_length(trim(program_name)) BETWEEN 1 AND 120),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT programs_date_order CHECK (end_date IS NULL OR end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS idx_programs_player_status ON public.programs(player_id, status);

-- ----------------------------------------------------------------------------
-- 5. WORKOUT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.workout_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  workout_number INTEGER NOT NULL CHECK (workout_number >= 1 AND workout_number <= 120),
  workout_date DATE NOT NULL DEFAULT CURRENT_DATE,
  completion_status TEXT NOT NULL DEFAULT 'pending' CHECK (completion_status IN ('pending', 'in_progress', 'completed', 'skipped')),
  completed_exercises JSONB NOT NULL DEFAULT '[]'::jsonb,
  rpe_score SMALLINT CHECK (rpe_score IS NULL OR (rpe_score >= 1 AND rpe_score <= 10)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (program_id, workout_number)
);

CREATE INDEX IF NOT EXISTS idx_workout_logs_player_date ON public.workout_logs(player_id, workout_date DESC);
CREATE INDEX IF NOT EXISTS idx_workout_logs_program_id ON public.workout_logs(program_id);

-- ----------------------------------------------------------------------------
-- 6. SKILL ASSESSMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skill_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  program_id UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  assessment_type TEXT NOT NULL CHECK (char_length(trim(assessment_type)) BETWEEN 1 AND 80),
  skill_category TEXT NOT NULL CHECK (char_length(trim(skill_category)) BETWEEN 1 AND 80),
  test_name TEXT NOT NULL CHECK (char_length(trim(test_name)) BETWEEN 1 AND 120),
  result NUMERIC(10,2) NOT NULL,
  unit TEXT NOT NULL CHECK (char_length(trim(unit)) BETWEEN 1 AND 40),
  assessment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skill_assessments_player_date ON public.skill_assessments(player_id, assessment_date DESC);
CREATE INDEX IF NOT EXISTS idx_skill_assessments_program_id ON public.skill_assessments(program_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_player_authorizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_assessments ENABLE ROW LEVEL SECURITY;

-- Profiles: player owns their row; authorized admins can view only consented records
CREATE POLICY "profiles_select_own_or_authorized_admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_authorized_admin_for_player(id));

CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_delete_own"
  ON public.profiles FOR DELETE
  USING (auth.uid() = id);

-- Staff roles: readable only by self (mutations strictly via service_role / migrations)
CREATE POLICY "staff_roles_select_self"
  ON public.staff_roles FOR SELECT
  USING (auth.uid() = user_id);

-- Admin authorizations: player can inspect or revoke authorizations for their own record
CREATE POLICY "authorizations_select_player_or_admin"
  ON public.admin_player_authorizations FOR SELECT
  USING (auth.uid() = player_id OR auth.uid() = admin_user_id);

CREATE POLICY "authorizations_insert_player_only"
  ON public.admin_player_authorizations FOR INSERT
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "authorizations_update_player_only"
  ON public.admin_player_authorizations FOR UPDATE
  USING (auth.uid() = player_id)
  WITH CHECK (auth.uid() = player_id);

-- Seasons
CREATE POLICY "seasons_select_own_or_admin"
  ON public.seasons FOR SELECT
  USING (auth.uid() = player_id OR public.is_authorized_admin_for_player(player_id));

CREATE POLICY "seasons_insert_own"
  ON public.seasons FOR INSERT
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "seasons_update_own"
  ON public.seasons FOR UPDATE
  USING (auth.uid() = player_id)
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "seasons_delete_own"
  ON public.seasons FOR DELETE
  USING (auth.uid() = player_id);

-- Games
CREATE POLICY "games_select_own_or_admin"
  ON public.games FOR SELECT
  USING (auth.uid() = player_id OR public.is_authorized_admin_for_player(player_id));

CREATE POLICY "games_insert_own"
  ON public.games FOR INSERT
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "games_update_own"
  ON public.games FOR UPDATE
  USING (auth.uid() = player_id)
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "games_delete_own"
  ON public.games FOR DELETE
  USING (auth.uid() = player_id);

-- Programs
CREATE POLICY "programs_select_own_or_admin"
  ON public.programs FOR SELECT
  USING (auth.uid() = player_id OR public.is_authorized_admin_for_player(player_id));

CREATE POLICY "programs_insert_own"
  ON public.programs FOR INSERT
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "programs_update_own"
  ON public.programs FOR UPDATE
  USING (auth.uid() = player_id)
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "programs_delete_own"
  ON public.programs FOR DELETE
  USING (auth.uid() = player_id);

-- Workout Logs
CREATE POLICY "workout_logs_select_own_or_admin"
  ON public.workout_logs FOR SELECT
  USING (auth.uid() = player_id OR public.is_authorized_admin_for_player(player_id));

CREATE POLICY "workout_logs_insert_own"
  ON public.workout_logs FOR INSERT
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "workout_logs_update_own"
  ON public.workout_logs FOR UPDATE
  USING (auth.uid() = player_id)
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "workout_logs_delete_own"
  ON public.workout_logs FOR DELETE
  USING (auth.uid() = player_id);

-- Skill Assessments
CREATE POLICY "skill_assessments_select_own_or_admin"
  ON public.skill_assessments FOR SELECT
  USING (auth.uid() = player_id OR public.is_authorized_admin_for_player(player_id));

CREATE POLICY "skill_assessments_insert_own"
  ON public.skill_assessments FOR INSERT
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "skill_assessments_update_own"
  ON public.skill_assessments FOR UPDATE
  USING (auth.uid() = player_id)
  WITH CHECK (auth.uid() = player_id);

CREATE POLICY "skill_assessments_delete_own"
  ON public.skill_assessments FOR DELETE
  USING (auth.uid() = player_id);
