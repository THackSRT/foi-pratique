/**
 * Configuration lue au build : variables publiques sans préfixe, mêmes noms que
 * dans Supabase (liste autorisée dans vite.config.ts, PUBLIC_ENV). Sans Supabase
 * configuré, l'application fonctionne en mode local uniquement.
 */
export const env = {
  supabaseUrl: import.meta.env.SUPABASE_URL as string | undefined,
  /** Clé « publishable » (ou, pour un ancien projet, la clé « anon »). */
  supabaseAnonKey: import.meta.env.SUPABASE_PUBLISHABLE_KEY as string | undefined,
  /** Clé publique VAPID des notifications push (la clé privée reste dans Supabase). */
  vapidPublicKey: import.meta.env.VAPID_PUBLIC_KEY as string | undefined,
  /** Adresse publique du site, où ramène le lien de connexion. Absente : l'adresse en cours. */
  siteUrl: (import.meta.env.SITE_URL as string | undefined)?.replace(/\/+$/, ''),
};

export const isSyncConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
