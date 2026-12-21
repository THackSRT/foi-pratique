/**
 * Configuration lue au build (variables Vite). Sans Supabase configuré,
 * l'application fonctionne en mode local uniquement.
 */
export const env = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  // Supabase propose maintenant une clé « publishable » à la place de la clé « anon » : les deux marchent.
  supabaseAnonKey: (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as
    | string
    | undefined,
  /** Clé publique VAPID des notifications push (la clé privée reste dans Supabase). */
  vapidPublicKey: import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined,
  /** Adresse publique du site, où ramène le lien de connexion. Absente : l'adresse en cours. */
  siteUrl: (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, ''),
};

export const isSyncConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
