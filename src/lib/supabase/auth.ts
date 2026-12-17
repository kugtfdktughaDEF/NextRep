import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient } from './client';
import { AppServiceError, ServiceResult, normalizeServiceError } from './errors';

export interface AuthStateSnapshot {
  isConfigured: boolean;
  isAuthenticated: boolean;
  user: User | null;
  session: Session | null;
}

const unconfiguredError = () =>
  new AppServiceError(
    'SUPABASE_NOT_CONFIGURED',
    'Supabase authentication is not connected yet. Configure SUPABASE_URL and SUPABASE_ANON_KEY first.',
    503
  );

export const SupabaseAuthService = {
  async getSessionSnapshot(): Promise<ServiceResult<AuthStateSnapshot>> {
    const client = getSupabaseClient();
    if (!client) {
      return {
        data: {
          isConfigured: false,
          isAuthenticated: false,
          user: null,
          session: null
        },
        error: null,
        source: 'unconfigured'
      };
    }

    try {
      const { data, error } = await client.auth.getSession();
      if (error) {
        return {
          data: null,
          error: normalizeServiceError(error),
          source: 'supabase'
        };
      }

      return {
        data: {
          isConfigured: true,
          isAuthenticated: Boolean(data.session?.user),
          user: data.session?.user ?? null,
          session: data.session ?? null
        },
        error: null,
        source: 'supabase'
      };
    } catch (err) {
      return {
        data: null,
        error: normalizeServiceError(err),
        source: 'supabase'
      };
    }
  },

  async signUpWithEmail(params: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<ServiceResult<User>> {
    const client = getSupabaseClient();
    if (!client) {
      return { data: null, error: unconfiguredError(), source: 'unconfigured' };
    }

    try {
      const { data, error } = await client.auth.signUp({
        email: params.email.trim(),
        password: params.password,
        options: {
          data: {
            display_name: params.displayName.trim()
          }
        }
      });

      if (error) {
        return { data: null, error: normalizeServiceError(error), source: 'supabase' };
      }

      return { data: data.user ?? null, error: null, source: 'supabase' };
    } catch (err) {
      return { data: null, error: normalizeServiceError(err), source: 'supabase' };
    }
  },

  async signInWithPassword(email: string, password: string): Promise<ServiceResult<Session>> {
    const client = getSupabaseClient();
    if (!client) {
      return { data: null, error: unconfiguredError(), source: 'unconfigured' };
    }

    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) {
        return { data: null, error: normalizeServiceError(error), source: 'supabase' };
      }

      return { data: data.session ?? null, error: null, source: 'supabase' };
    } catch (err) {
      return { data: null, error: normalizeServiceError(err), source: 'supabase' };
    }
  },

  async signOut(): Promise<ServiceResult<boolean>> {
    const client = getSupabaseClient();
    if (!client) {
      return { data: true, error: null, source: 'unconfigured' };
    }

    try {
      const { error } = await client.auth.signOut();
      if (error) {
        return { data: null, error: normalizeServiceError(error), source: 'supabase' };
      }
      return { data: true, error: null, source: 'supabase' };
    } catch (err) {
      return { data: null, error: normalizeServiceError(err), source: 'supabase' };
    }
  },

  subscribeAuthChanges(callback: (session: Session | null) => void): () => void {
    const client = getSupabaseClient();
    if (!client) {
      return () => {};
    }

    const { data } = client.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }
};
