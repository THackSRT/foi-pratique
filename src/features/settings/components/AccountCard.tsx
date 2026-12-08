import { useRepository } from '../../../data/repositoryContext';
import type { SyncStatus } from '../../../data/syncedRepository';
import { Card } from '../../../shared/ui';
import { useAuth } from '../../auth/authContext';
import { LoginForm } from '../../auth/LoginForm';

const STATUS_LABELS: Record<SyncStatus, string> = {
  idle: 'Synchronisé',
  syncing: 'Synchronisation…',
  offline: 'Hors ligne : les données seront envoyées au retour du réseau',
  error: 'Erreur de synchronisation : les données restent enregistrées sur cet appareil',
};

export function AccountCard() {
  const auth = useAuth();
  const { syncStatus } = useRepository();

  if (!auth.enabled) {
    return (
      <Card title="Compte et synchronisation">
        <p>
          La synchronisation n’est pas configurée sur ce déploiement : les données restent sur cet appareil. Voir le
          fichier README pour activer Supabase.
        </p>
      </Card>
    );
  }

  if (!auth.userId) {
    return (
      <Card title="Compte et synchronisation">
        <p>Connecte-toi pour retrouver ton suivi sur tous tes appareils.</p>
        <LoginForm />
      </Card>
    );
  }

  return (
    <Card title="Compte et synchronisation">
      <p>
        Connecté : <strong>{auth.email}</strong>
      </p>
      {syncStatus && <p className="muted">{STATUS_LABELS[syncStatus]}</p>}
      <button className="button button--ghost" type="button" onClick={() => void auth.signOut()}>
        Se déconnecter
      </button>
    </Card>
  );
}
