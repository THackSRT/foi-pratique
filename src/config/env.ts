/**
 * Configuration lue au build (variables Vite). Sans Supabase configuré,
 * l'application fonctionne en mode local uniquement.
 */
export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
};

export const isSyncConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
