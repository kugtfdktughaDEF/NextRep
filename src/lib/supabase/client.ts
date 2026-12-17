import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../../types/database';

export interface SupabaseConfigurationStatus {
  configured: boolean;
  connected: boolean;
  urlConfigured: boolean;
  anonKeyConfigured: boolean;
  missingVariables: string[];
  mode: 'supabase_ready' | 'local_preview_fallback';
}

let cachedClient: SupabaseClient<Database> | null = null;

function readClientEnv(): { url: string; anonKey: string } {
  const url =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) || '';
  const anonKey =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) || '';

  return {
    url: typeof url === 'string' ? url.trim() : '',
    anonKey: typeof anonKey === 'string' ? anonKey.trim() : ''
  };
}

/**
 * Reports whether public Supabase credentials have been provided.
 * Never fabricates credentials or falsely claims a live connection.
 */
export function getSupabaseConfigurationStatus(): SupabaseConfigurationStatus {
  const { url, anonKey } = readClientEnv();
  const urlConfigured = url.length > 0 && url.startsWith('https://');
  const anonKeyConfigured = anonKey.length > 0;

  const missingVariables: string[] = [];
  if (!urlConfigured) missingVariables.push('VITE_SUPABASE_URL / SUPABASE_URL');
  if (!anonKeyConfigured) missingVariables.push('VITE_SUPABASE_ANON_KEY / SUPABASE_ANON_KEY');

  const configured = urlConfigured && anonKeyConfigured;

  return {
    configured,
    connected: false, // Becomes true only after an active health/session check succeeds
    urlConfigured,
    anonKeyConfigured,
    missingVariables,
    mode: configured ? 'supabase_ready' : 'local_preview_fallback'
  };
}

/**
 * Returns a typed Supabase browser client when VITE_SUPABASE_URL and
 * VITE_SUPABASE_ANON_KEY are configured; otherwise returns null safely.
 */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (cachedClient) return cachedClient;

  const { url, anonKey } = readClientEnv();
  if (!url || !anonKey) {
    return null;
  }

  cachedClient = createClient<Database>(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });

  return cachedClient;
}
