import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, isSyncConfigured } from '../config/env';

/**
 * Client Supabase unique, ou `null` si la synchronisation n'est pas configurée.
 * Flux PKCE : un lien de connexion ne transporte jamais de jeton dans l'adresse,
 * seulement un code à usage unique échangé par le navigateur qui l'a demandé.
 */
export const supabase: SupabaseClient | null = isSyncConfigured
  ? createClient(env.supabaseUrl!, env.supabaseAnonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' },
    })
  : null;
