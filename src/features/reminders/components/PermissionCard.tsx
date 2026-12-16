import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../../shared/ui';
import { useInstallPrompt } from '../../install/useInstallPrompt';
import { useReminders } from '../hooks/useReminders';
import { showNotification, type PermissionState } from '../notifier';

interface Props {
  permission: PermissionState;
  onAsk(): void;
}

/** Autorisation des notifications, pause générale et essai. */
export function PermissionCard({ permission, onAsk }: Props) {
  const { paused, setPaused } = useReminders();
  const { installed, ios } = useInstallPrompt();
  const navigate = useNavigate();
  const [testFailed, setTestFailed] = useState(false);

  const test = async () => {
    const ok = await showNotification(
      { tag: 'test', title: 'Foi & pratique', body: 'Les rappels fonctionnent sur cet appareil.', path: '/rappels' },
      (path) => navigate(path),
    );
    setTestFailed(!ok);
  };

  return (
    <Card title="Notifications sur cet appareil">
      {permission === 'unsupported' ? (
        <p className="notice">
          {ios && !installed
            ? 'Sur iPhone, les notifications ne marchent que si l’application est installée sur l’écran d’accueil (iOS 16.4 ou plus récent).'
            : 'Ce navigateur ne permet pas les notifications ici. Ouvre l’application depuis son adresse publique ou installe-la.'}
        </p>
      ) : permission === 'denied' ? (
        <p className="notice">
          Les notifications sont bloquées pour ce site. Autorise-les dans les réglages du navigateur (icône à gauche de
          l’adresse), puis recharge la page.
        </p>
      ) : permission === 'default' ? (
        <>
          <p>Autorise les notifications pour recevoir les rappels choisis ci-dessous.</p>
          <button className="button" type="button" onClick={onAsk}>
            Autoriser les notifications
          </button>
        </>
      ) : (
        <p className="reminders__ok">Notifications autorisées.</p>
      )}

      <label className="reminder__toggle reminders__pause">
        <input type="checkbox" role="switch" checked={paused} onChange={(e) => setPaused(e.target.checked)} />
        <span className="reminder__switch" aria-hidden="true" />
        <span className="reminder__text">
          <span className="reminder__title">Mettre tous les rappels en pause</span>
          <span className="reminder__body">Tes réglages sont gardés : tu les retrouves en reprenant.</span>
        </span>
      </label>

      {permission === 'granted' && !paused && (
        <button className="button button--ghost" type="button" onClick={() => void test()}>
          Envoyer une notification d’essai
        </button>
      )}
      {testFailed && <p className="notice">La notification n’a pas pu s’afficher sur cet appareil.</p>}

      <p className="muted reminders__limits">
        Les rappels partent de l’application elle-même : ils arrivent tant qu’elle est ouverte ou en arrière-plan. Si
        le téléphone l’a complètement fermée, le rappel du moment est sauté. Ces réglages restent sur cet appareil.
      </p>
    </Card>
  );
}
