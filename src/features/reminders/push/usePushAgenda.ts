import { useCallback, useEffect, useRef } from 'react';
import { buildAgenda } from '../../../domain/agenda';
import { computeTimes } from '../../../domain/prayerTimes';
import { useAuth } from '../../auth/authContext';
import { useHijriOffset } from '../../hijri/hijriOffset';
import { useFastingDoc } from '../../jeune/fastingStores';
import { usePrayerSettings } from '../../prayers/hooks/usePrayerSettings';
import { PRAYER_NAMES } from '../prayerNames';
import { useReminders } from '../hooks/useReminders';
import { currentSubscription, keysOf } from './pushClient';
import { uploadAgenda } from './pushAgendaSync';

/** Réserve minimale entre deux envois du planning quand l'application revient au premier plan. */
/** Demande d'envoi immédiat du planning (activation depuis la page des rappels). */
export const PUSH_SYNC_EVENT = 'foi-pratique:push-sync';

const REFRESH_MS = 30 * 60 * 1000;

/**
 * Tient à jour, côté serveur, le planning des notifications de cet appareil : à l'ouverture,
 * à chaque changement de réglage, et quand l'application revient au premier plan.
 * Ne fait rien sans compte connecté ni abonnement push.
 */
export function usePushAgenda() {
  const { userId } = useAuth();
  const { reminders, paused, prayer, fasting } = useReminders();
  const { settings: place } = usePrayerSettings();
  const { doc } = useFastingDoc();
  const { offset } = useHijriOffset();
  const plan = doc.plan;
  const lastRun = useRef(0);

  const sync = useCallback(async () => {
    if (!userId || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const sub = await currentSubscription();
    if (!sub) return;
    const items = buildAgenda({
      now: new Date(),
      reminders,
      paused,
      prayer,
      fasting,
      plan,
      hijriOffset: offset,
      timesFor: (day) => computeTimes(place, day),
      prayerNames: PRAYER_NAMES,
    });
    try {
      await uploadAgenda(userId, keysOf(sub), items);
      lastRun.current = Date.now();
    } catch {
      // Hors ligne ou serveur indisponible : le prochain changement ou retour réessaiera.
    }
  }, [userId, reminders, paused, prayer, fasting, plan, offset, place]);

  useEffect(() => {
    const timer = window.setTimeout(() => void sync(), 1500);
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastRun.current > REFRESH_MS) void sync();
    };
    const onRequest = () => void sync();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener(PUSH_SYNC_EVENT, onRequest);
    return () => {
      window.removeEventListener(PUSH_SYNC_EVENT, onRequest);
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [sync]);

  return sync;
}
