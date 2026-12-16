import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '../features/auth/authContext';
import { onDocumentWrite, type SyncedDocument } from '../shared/lib/localStore';
import { createDataSession, GUEST_NAMESPACE } from './createRepository';
import { LocalRepository } from './localRepository';
import { RepositoryContext, type RepositoryState } from './repositoryContext';
import { supabase } from './supabaseClient';
import { recordKey, type SyncRecord } from './syncRecords';

interface Props {
  children: ReactNode;
  /** Documents de l'appareil synchronisés avec le compte (99 noms, invocations personnelles). */
  documents: SyncedDocument[];
}

/** Crée l'accès aux données adapté à la session (invité ou synchronisé). */
export function RepositoryProvider({ children, documents }: Props) {
  const { userId, loading } = useAuth();
  const [version, setVersion] = useState(0);

  const session = useMemo(() => createDataSession(supabase, userId, documents), [userId, documents]);

  useEffect(() => {
    const { engine } = session;
    if (!engine) return;
    const offData = engine.onDataChange(() => setVersion((v) => v + 1));
    const offDocs = onDocumentWrite((name) => engine.markDirty(recordKey.doc(name)));

    // Les données saisies en invité sur cet appareil rejoignent le compte, puis quittent l'espace invité.
    const guest = new LocalRepository(GUEST_NAMESPACE);
    if (!guest.isEmpty()) {
      const records = guest.recordKeys().map((k) => guest.getRecord(k)).filter((r): r is SyncRecord => !!r);
      engine.adopt(records);
      guest.clear();
    }

    // Documents modifiés hors connexion depuis le dernier passage : à envoyer.
    const lastSync = engine.getState().lastSyncedAt;
    for (const d of documents) {
      const at = d.store.updatedAt();
      if (at && (!lastSync || at > lastSync)) engine.markDirty(recordKey.doc(d.syncKey));
    }

    engine.start();
    return () => {
      offData();
      offDocs();
      engine.stop();
    };
  }, [session, documents]);

  const value = useMemo<RepositoryState>(
    () => ({
      repository: session.repository,
      version,
      sync: session.engine,
      clearDevice() {
        session.engine?.forget();
        session.local?.clear();
      },
    }),
    [session, version],
  );

  // Tant que la session n'est pas connue, rien n'est affiché : aucune saisie ne part dans le mauvais espace.
  if (loading) return null;
  return <RepositoryContext.Provider value={value}>{children}</RepositoryContext.Provider>;
}
