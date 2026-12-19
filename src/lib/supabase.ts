import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export let supabase: SupabaseClient | null = null;
export let isSupabaseConfigured = false;

let initialization: Promise<SupabaseClient | null> | null = null;

export function initializeSupabase(): Promise<SupabaseClient | null> {
  if (initialization) return initialization;

  initialization = (async () => {
    try {
      // Vite exposes VITE_* values to the client at build time. This is the
      // primary path for static previews/hosting where the Vite middleware
      // endpoint below is not available.
      let supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
      let supabasePublishableKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

      // Keep the runtime endpoint as a fallback for environments (such as
      // AI Studio) that inject configuration when the dev/preview server runs.
      if (!supabaseUrl || !supabasePublishableKey) {
        const response = await fetch('/api/public-config', {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        if (!response.ok) throw new Error('Unable to load app configuration.');

        const config: { supabaseUrl?: string; supabasePublishableKey?: string } =
          await response.json();
        supabaseUrl = supabaseUrl || config.supabaseUrl || '';
        supabasePublishableKey =
          supabasePublishableKey || config.supabasePublishableKey || '';
      }

      if (!supabaseUrl || !supabasePublishableKey) {
        isSupabaseConfigured = false;
        return null;
      }

      supabase = createClient(supabaseUrl, supabasePublishableKey, {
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
