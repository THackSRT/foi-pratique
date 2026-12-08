import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, isSyncConfigured } from '../config/env';

/** Client Supabase unique, ou `null` si la synchronisation n'est pas configurée. */
export const supabase: SupabaseClient | null = isSyncConfigured
  ? createClient(env.supabaseUrl!, env.supabaseAnonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;
