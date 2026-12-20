import { useEffect, useState } from 'react';
import { Card } from '../../../shared/ui';
import { useInstallPrompt } from '../../install/useInstallPrompt';
import { useAuth } from '../../auth/authContext';
import { PUSH_SYNC_EVENT } from './usePushAgenda';
import { currentSubscription, pushConfigured, pushSupported, subscribeToPush, unsubscribeFromPush } from './pushClient';
import { removeSubscription } from './pushAgendaSync';
import type { PermissionState } from '../notifier';

interface Props {
  permission: PermissionState;
  onAsk(): Promise<void> | void;
}

/** Réception des rappels application fermée (notifications push). */
export function PushCard({ permission, onAsk }: Props) {
  const { enabled, userId } = useAuth();
  const { installed, ios } = useInstallPrompt();
  const [active, setActive] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void currentSubscription().then((s) => !cancelled && setActive(Boolean(s)));
    return () => {
      cancelled = true;
    };
  }, [permission]);

  const turnOn = async () => {
    setBusy(true);
    setError(null);
    try {
      if (permission !== 'granted') await onAsk();
      if (Notification.permission !== 'granted') throw new Error('perm');
      await subscribeToPush();
      window.dispatchEvent(new Event(PUSH_SYNC_EVENT));
      setActive(true);
    } catch (e) {
      setError(
        (e as Error).message === 'perm'
          ? 'L’autorisation des notifications est nécessaire.'
          : 'L’activation a échoué. Vérifie ta connexion et réessaie.',
      );
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async () => {
    setBusy(true);
    setError(null);
    try {
      const endpoint = await unsubscribeFromPush();
      if (endpoint && userId) await removeSubscription(userId, endpoint);
      setActive(false);
    } catch {
      setError('La désactivation a échoué.');
    } finally {
      setBusy(false);
    }
  };

  let content;
  if (!pushSupported()) {
    content =
      ios && !installed ? (
        <p className="notice">
          Sur iPhone, installe d’abord l’application : bouton Partager, puis « Sur l’écran d’accueil », et ouvre-la depuis
          l’icône (iOS 16.4 ou plus récent).
        </p>
      ) : (
        <p className="notice">Ce navigateur ne reçoit pas les notifications quand l’application est fermée.</p>
      );
  } else if (!enabled || !pushConfigured()) {
    content = (
      <p className="notice">
        Pas encore configuré sur ce site : il faut la synchronisation Supabase et la clé VAPID (voir le README).
      </p>
    );
  } else if (!userId) {
    content = <p className="notice">Connecte-toi (page Compte) : le serveur envoie les rappels à ton compte.</p>;
  } else if (permission === 'denied') {
    content = <p className="notice">Les notifications sont bloquées pour ce site dans les réglages de l’appareil.</p>;
  } else if (active) {
    content = (
      <>
        <p className="reminders__ok">Actif sur cet appareil : les rappels arrivent même application fermée.</p>
        <button className="button button--ghost" type="button" disabled={busy} onClick={() => void turnOff()}>
          Désactiver sur cet appareil
        </button>
      </>
    );
  } else {
    content = (
      <>
        <p>Reçois les rappels même quand l’application est fermée. À activer sur chaque appareil.</p>
        <button className="button" type="button" disabled={busy || active === null} onClick={() => void turnOn()}>
          Activer application fermée
        </button>
      </>
    );
  }

  return (
    <Card title="Rappels application fermée">
      {content}
      {error && <p className="notice">{error}</p>}
      <p className="muted reminders__limits">
        Les prochains 7 jours sont préparés à chaque ouverture : ouvre l’application au moins une fois par semaine. Sur
        Android, l’économie de batterie peut retarder un rappel.
      </p>
    </Card>
  );
}
