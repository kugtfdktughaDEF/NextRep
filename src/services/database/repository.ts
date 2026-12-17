import { getSupabaseClient, getSupabaseConfigurationStatus } from '../../lib/supabase/client';
import { AppServiceError, ServiceResult, normalizeServiceError } from '../../lib/supabase/errors';
import type {
  Database,
  GameRow,
  ProfileRow,
  ProgramRow,
  SeasonRow,
  SkillAssessmentRow,
  WorkoutLogRow
} from '../../types/database';

type TableName = keyof Database['public']['Tables'];

function notConfiguredResult<T>(message: string): ServiceResult<T> {
  return {
    data: null,
    error: new AppServiceError('SUPABASE_NOT_CONFIGURED', message, 503),
    source: 'unconfigured'
  };
}

/**
 * Typed Database Service Layer separating Supabase persistence from UI views.
 * Every query relies on Supabase RLS (auth.uid()) for player-scoped isolation.
 */
export const DatabaseRepository = {
  async checkConnectionStatus(): Promise<{
    clientConfigured: boolean;
    serverConfigured: boolean;
    connected: boolean;
    missingVariables: string[];
  }> {
    const clientStatus = getSupabaseConfigurationStatus();
    let serverConfigured = false;

    try {
      const res = await fetch('/api/supabase/status');
      if (res.ok) {
        const json = await res.json();
        serverConfigured = Boolean(json.configured);
      }
    } catch {
      serverConfigured = false;
    }

    const client = getSupabaseClient();
    let connected = false;

    if (client && clientStatus.configured) {
      try {
        const { error } = await client.auth.getSession();
        connected = !error;
      } catch {
        connected = false;
      }
    }

    return {
      clientConfigured: clientStatus.configured,
      serverConfigured,
      connected,
      missingVariables: clientStatus.missingVariables
    };
  },

  async getOwnProfile(userId: string): Promise<ServiceResult<ProfileRow>> {
    const client = getSupabaseClient();
    if (!client) {
      return notConfiguredResult('Supabase client is not configured yet.');
    }

    try {
      const { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) return { data: null, error: normalizeServiceError(error), source: 'supabase' };
      return { data: data as ProfileRow, error: null, source: 'supabase' };
    } catch (err) {
      return { data: null, error: normalizeServiceError(err), source: 'supabase' };
    }
  },

  async upsertOwnProfile(
    payload: Database['public']['Tables']['profiles']['Insert']
  ): Promise<ServiceResult<ProfileRow>> {
    const client = getSupabaseClient();
    if (!client) {
      return notConfiguredResult('Supabase client is not configured yet.');
    }

    try {
      const { data, error } = await client
        .from('profiles')
        .upsert(payload, { onConflict: 'id' })
        .select()
        .single();

      if (error) return { data: null, error: normalizeServiceError(error), source: 'supabase' };
      return { data: data as ProfileRow, error: null, source: 'supabase' };
    } catch (err) {
      return { data: null, error: normalizeServiceError(err), source: 'supabase' };
    }
  },

  async listSeasons(playerId: string): Promise<ServiceResult<SeasonRow[]>> {
    return listPlayerRows<SeasonRow>('seasons', playerId, 'start_date');
  },

  async listGames(playerId: string, seasonId?: string): Promise<ServiceResult<GameRow[]>> {
    const client = getSupabaseClient();
    if (!client) return notConfiguredResult('Supabase client is not configured yet.');

    try {
      let query = client
        .from('games')
        .select('*')
        .eq('player_id', playerId)
        .order('game_date', { ascending: false });

      if (seasonId) {
        query = query.eq('season_id', seasonId);
      }

      const { data, error } = await query;
      if (error) return { data: null, error: normalizeServiceError(error), source: 'supabase' };
      return { data: (data || []) as GameRow[], error: null, source: 'supabase' };
    } catch (err) {
      return { data: null, error: normalizeServiceError(err), source: 'supabase' };
    }
  },

  async listPrograms(playerId: string): Promise<ServiceResult<ProgramRow[]>> {
    return listPlayerRows<ProgramRow>('programs', playerId, 'created_at');
  },

  async listWorkoutLogs(playerId: string, programId?: string): Promise<ServiceResult<WorkoutLogRow[]>> {
    const client = getSupabaseClient();
    if (!client) return notConfiguredResult('Supabase client is not configured yet.');

    try {
      let query = client
        .from('workout_logs')
        .select('*')
        .eq('player_id', playerId)
        .order('workout_date', { ascending: false });

      if (programId) {
        query = query.eq('program_id', programId);
      }

      const { data, error } = await query;
      if (error) return { data: null, error: normalizeServiceError(error), source: 'supabase' };
      return { data: (data || []) as WorkoutLogRow[], error: null, source: 'supabase' };
    } catch (err) {
      return { data: null, error: normalizeServiceError(err), source: 'supabase' };
    }
  },

  async listSkillAssessments(playerId: string): Promise<ServiceResult<SkillAssessmentRow[]>> {
    return listPlayerRows<SkillAssessmentRow>('skill_assessments', playerId, 'assessment_date');
  }
};

async function listPlayerRows<TRow>(
  table: Exclude<TableName, 'profiles'>,
  playerId: string,
  orderColumn: string
): Promise<ServiceResult<TRow[]>> {
  const client = getSupabaseClient();
  if (!client) {
    return notConfiguredResult('Supabase client is not configured yet.');
  }

  try {
    const { data, error } = await client
      .from(table)
      .select('*')
      .eq('player_id', playerId)
      .order(orderColumn, { ascending: false });

    if (error) return { data: null, error: normalizeServiceError(error), source: 'supabase' };
    return { data: (data || []) as unknown as TRow[], error: null, source: 'supabase' };
  } catch (err) {
    return { data: null, error: normalizeServiceError(err), source: 'supabase' };
  }
}
