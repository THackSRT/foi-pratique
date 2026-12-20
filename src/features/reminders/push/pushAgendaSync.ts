import { supabase } from '../../../data/supabaseClient';
import type { AgendaItem } from '../../../domain/agenda';
import type { SubscriptionKeys } from './pushClient';

/** Envoie l'abonnement de cet appareil et son planning au serveur. */
export async function uploadAgenda(userId: string, keys: SubscriptionKeys, items: AgendaItem[]): Promise<void> {
  if (!supabase) throw new Error('Synchronisation non configurée');
  const { error: subError } = await supabase.from('push_subscriptions').upsert(
    { user_id: userId, endpoint: keys.endpoint, p256dh: keys.p256dh, auth: keys.auth, updated_at: new Date().toISOString() },
    { onConflict: 'user_id,endpoint' },
  );
  if (subError) throw subError;
  const { error } = await supabase.rpc('replace_push_agenda', { p_endpoint: keys.endpoint, p_items: items });
  if (error) throw error;
}

/** Retire cet appareil du serveur (son planning part avec lui). */
export async function removeSubscription(userId: string, endpoint: string): Promise<void> {
  if (!supabase) return;
  await supabase.from('push_subscriptions').delete().eq('user_id', userId).eq('endpoint', endpoint);
}
