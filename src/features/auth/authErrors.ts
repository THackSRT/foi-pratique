/** Message clair, en français, pour une erreur de connexion Supabase. */
export function authErrorMessage(error: unknown): string {
  const raw = error && typeof error === 'object' && 'message' in error ? String(error.message) : String(error ?? '');
  const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : '';
  const m = raw.toLowerCase();

  if (code === 'otp_expired' || m.includes('expired') || m.includes('invalid') && m.includes('token'))
    return 'Code incorrect ou expiré. Demande un nouveau code.';
  if (code === 'over_email_send_rate_limit' || m.includes('email rate limit'))
    return 'Trop d’e-mails envoyés pour le moment. Réessaie dans un moment.';
  if (m.includes('for security purposes') || code === 'over_request_rate_limit')
    return 'Attends quelques secondes avant de redemander un code.';
  if (m.includes('code verifier') || code === 'bad_code_verifier' || code === 'flow_state_not_found')
    return 'Ce lien a été ouvert dans un autre navigateur. Utilise plutôt le code reçu par e-mail.';
  if (m.includes('signups not allowed')) return 'La création de compte est fermée sur ce site.';
  if (m.includes('invalid') && m.includes('email')) return 'Adresse e-mail invalide.';
  if (/failed to fetch|network|load failed/.test(m)) return 'Pas de connexion à Internet.';
  return raw || 'Erreur inconnue.';
}
