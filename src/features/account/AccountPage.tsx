import { useState } from 'react';
import { useRepository, useSyncState } from '../../data/repositoryContext';
import type { SyncStatus } from '../../data/syncEngine';
import { Card, PageHeader } from '../../shared/ui';
import { useAuth, type SignOutScope } from '../auth/authContext';
import { LoginForm } from '../auth/LoginForm';
import './account.css';

const STATUS_LABELS: Record<SyncStatus, string> = {
  idle: 'À jour',
  syncing: 'Synchronisation…',
  offline: 'Hors ligne : tout est enregistré sur l’appareil et partira au retour du réseau.',
  error: 'Le serveur a refusé la synchronisation. Tes données restent enregistrées sur l’appareil.',
};

const CONFIRM_WORD = 'SUPPRIMER';

function formatTime(iso: string | null) {
  if (!iso) return 'jamais';
  return new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
}

/** Compte : connexion, état de la synchronisation, déconnexion et suppression. */
export function AccountPage() {
  const auth = useAuth();
  const { sync, clearDevice } = useRepository();
  const state = useSyncState();
  const adopted = state?.adopted ?? 0;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmText, setConfirmText] = useState('');

  const header = (
    <PageHeader
      eyebrow="Compte"
      title="Compte et synchronisation"
      subtitle="Retrouve ton suivi sur tous tes appareils. Sans compte, tout reste sur cet appareil."
    />
  );

  if (!auth.enabled) {
    return (
      <>
        {header}
        <Card>
          <p>La synchronisation n’est pas configurée sur ce site : tes données restent sur cet appareil.</p>
        </Card>
      </>
    );
  }

  const linkError = auth.linkError && (
    <div className="account-alert" role="alert">
      <span>{auth.linkError}</span>
      <button type="button" className="link-button" onClick={auth.dismissLinkError}>
        Fermer
      </button>
    </div>
  );

  if (!auth.userId) {
    return (
      <>
        {header}
        {linkError}
        <Card title="Se connecter ou créer un compte">
          <p className="muted">
            Pas de mot de passe : un code à usage unique est envoyé à ton adresse. Ce que tu as déjà saisi sur cet
            appareil sera rattaché à ton compte.
          </p>
          <LoginForm />
        </Card>
        <SyncedDataCard />
      </>
    );
  }

  const run = async (op: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await op();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue.');
    } finally {
      setBusy(false);
    }
  };

  /** Envoie ce qui reste, prévient si des modifications seraient perdues, puis efface l'appareil. */
  const leave = (scope: SignOutScope) =>
    run(async () => {
      if (sync) {
        await sync.sync();
        const pending = sync.getState().pending;
        if (
          pending > 0 &&
          !window.confirm(
            `${pending} modification${pending > 1 ? 's n’ont' : ' n’a'} pas encore été envoyée${pending > 1 ? 's' : ''} au serveur et ${pending > 1 ? 'seront perdues' : 'sera perdue'}. Se déconnecter quand même ?`,
          )
        )
          return;
      }
      await auth.signOut(scope);
      clearDevice();
    });

  const remove = () =>
    run(async () => {
      if (!window.confirm('Supprimer définitivement ton compte et toutes tes données ? Cette action est irréversible.'))
        return;
      await auth.deleteAccount();
      clearDevice();
    });

  return (
    <>
      {header}
      {linkError}

      <Card title="Mon compte">
        <p>
          Connecté avec <strong>{auth.email}</strong>
        </p>
        {adopted > 0 && (
          <p className="account-note">
            {adopted} élément{adopted > 1 ? 's' : ''} saisi{adopted > 1 ? 's' : ''} sur cet appareil avant la
            connexion {adopted > 1 ? 'ont été rattachés' : 'a été rattaché'} à ton compte.
          </p>
        )}
      </Card>

      {state && (
        <Card title="Synchronisation">
          <p className={`account-status account-status--${state.status}`}>
            <span className="account-status__dot" aria-hidden="true" />
            {STATUS_LABELS[state.status]}
          </p>
          {state.error && <p className="muted account-detail">Détail : {state.error}</p>}
          <dl className="account-facts">
            <dt>Dernière synchronisation</dt>
            <dd>{formatTime(state.lastSyncedAt)}</dd>
            <dt>En attente d’envoi</dt>
            <dd>{state.pending === 0 ? 'rien' : `${state.pending} modification${state.pending > 1 ? 's' : ''}`}</dd>
          </dl>
          <button
            type="button"
            className="button button--ghost"
            disabled={state.status === 'syncing'}
            onClick={() => void sync?.sync()}
          >
            Synchroniser maintenant
          </button>
        </Card>
      )}

      <SyncedDataCard />

      <Card title="Sécurité">
        <p className="muted">
          À la déconnexion, tes données sont effacées de cet appareil après l’envoi au serveur : la personne suivante
          ne voit rien.
        </p>
        <div className="account-actions">
          <button type="button" className="button" disabled={busy} onClick={() => void leave('local')}>
            Se déconnecter
          </button>
          <button type="button" className="button button--ghost" disabled={busy} onClick={() => void leave('global')}>
            Se déconnecter de tous les appareils
          </button>
        </div>
        {error && (
          <p className="login__error" role="alert">
            {error}
          </p>
        )}
      </Card>

      <Card title="Supprimer mon compte" className="account-danger">
        <p>
          Ton compte et toutes tes données (journées, bilans, évaluations, 99 noms, invocations, jeûnes à rattraper) sont supprimés du
          serveur et de cet appareil. Pense à faire une sauvegarde avant, dans Réglages.
        </p>
        <label className="field">
          <span className="field__label">Pour confirmer, écris {CONFIRM_WORD}</span>
          <input
            className="field__input"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            autoComplete="off"
          />
        </label>
        <button
          type="button"
          className="button account-danger__button"
          disabled={busy || confirmText.trim().toUpperCase() !== CONFIRM_WORD}
          onClick={() => void remove()}
        >
          Supprimer définitivement
        </button>
      </Card>
    </>
  );
}

function SyncedDataCard() {
  return (
    <Card title="Ce qui est synchronisé">
      <ul className="account-list">
        <li>Prières, surérogatoires, invocations, Coran, étude, aumônes et jeûnes cochés</li>
        <li>Bilans du soir et de la semaine (Journal)</li>
        <li>Phase du parcours et évaluations « Ma foi »</li>
        <li>Progression dans les 99 noms, invocations personnelles et jours de jeûne à rattraper</li>
      </ul>
      <p className="muted">
        Les rappels et le lieu des horaires de prière restent propres à chaque appareil. Tes données sont privées :
        personne d’autre ne peut les lire.
      </p>
    </Card>
  );
}
