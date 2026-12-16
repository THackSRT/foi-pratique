import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isValidTime } from '../../../domain/reminders';
import { Card } from '../../../shared/ui';
import { useInstallPrompt } from '../../install/useInstallPrompt';
import { useReminders } from '../hooks/useReminders';
import { permissionState, requestPermission, showNotification, type PermissionState } from '../notifier';
import '../reminders.css';

/** Réglage des rappels quotidiens et de l'autorisation des notifications. */
export function RemindersCard() {
  const { reminders, update } = useReminders();
  const { installed, ios } = useInstallPrompt();
  const navigate = useNavigate();
  const [permission, setPermission] = useState<PermissionState>(permissionState);
  const [testFailed, setTestFailed] = useState(false);

  const ask = async () => setPermission(await requestPermission());

  const test = async () => {
    const ok = await showNotification(
      { tag: 'test', title: 'Foi & pratique', body: 'Les rappels fonctionnent sur cet appareil.', path: '/dua/matin-soir' },
      (path) => navigate(path),
    );
    setTestFailed(!ok);
  };

  const toggle = async (id: string, enabled: boolean) => {
    update(id, { enabled });
    if (enabled && permission === 'default') await ask();
  };

  return (
    <Card title="Rappels">
      <p>
        Reçois une notification pour les adhkār du matin et du soir, le bilan de la journée et les invocations du
        coucher. Toucher la notification ouvre la bonne page.
      </p>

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
        <button className="button" type="button" onClick={() => void ask()}>
          Autoriser les notifications
        </button>
      ) : null}

      <ul className="reminders">
        {reminders.map((r) => (
          <li key={r.id} className="reminder">
            <label className="reminder__toggle">
              <input
                type="checkbox"
                role="switch"
                checked={r.enabled}
                onChange={(e) => void toggle(r.id, e.target.checked)}
              />
              <span className="reminder__switch" aria-hidden="true" />
              <span className="reminder__text">
                <span className="reminder__title">{r.title}</span>
                <span className="reminder__body">{r.body}</span>
              </span>
            </label>
            <input
              type="time"
              className="reminder__time"
              aria-label={`Heure : ${r.title}`}
              value={r.time}
              onChange={(e) => isValidTime(e.target.value) && update(r.id, { time: e.target.value })}
            />
          </li>
        ))}
      </ul>

      {permission === 'granted' && (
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
