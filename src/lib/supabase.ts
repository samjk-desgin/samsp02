import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export let supabase: SupabaseClient | null = null;
export let isSupabaseConfigured = false;

let initialization: Promise<SupabaseClient | null> | null = null;

export function initializeSupabase(): Promise<SupabaseClient | null> {
  if (initialization) return initialization;

  initialization = (async () => {
    try {
      const response = await fetch('/api/public-config', {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('Unable to load app configuration.');

      const config: { supabaseUrl?: string; supabasePublishableKey?: string } =
        await response.json();

      if (!config.supabaseUrl || !config.supabasePublishableKey) {
        isSupabaseConfigured = false;
        return null;
      }

      supabase = createClient(config.supabaseUrl, config.supabasePublishableKey, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
        },
      });
      isSupabaseConfigured = true;
      return supabase;
    } catch {
      isSupabaseConfigured = false;
      supabase = null;
      initialization = null;
      return null;
    }
  })();

  return initialization;
}
