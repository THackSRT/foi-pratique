import { useEffect } from 'react';
import { useRouteError } from 'react-router-dom';
import { Card } from '../shared/ui';

const RELOAD_FLAG = 'foi-pratique:chunk-reload';

/** Une page d'une ancienne version a disparu du serveur après une mise à jour. */
function isStaleChunk(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /dynamically imported module|Importing a module script failed|Loading chunk|error loading dynamically/i.test(message);
}

/** Erreur de route : après une mise à jour, on recharge une fois pour récupérer la nouvelle version. */
export function RouteError() {
  const error = useRouteError();
  const stale = isStaleChunk(error);

  useEffect(() => {
    if (!stale) return;
    // Un seul rechargement automatique par minute, pour ne jamais boucler.
    try {
      const last = Number(sessionStorage.getItem(RELOAD_FLAG) ?? 0);
      if (Date.now() - last < 60_000) return;
      sessionStorage.setItem(RELOAD_FLAG, String(Date.now()));
    } catch {
      return;
    }
    window.location.reload();
  }, [stale]);

  return (
    <Card title={stale ? 'Mise à jour en cours…' : 'Un problème est survenu'}>
      <p>
        {stale
          ? 'Une nouvelle version de l’application est disponible. Elle se charge.'
          : 'La page n’a pas pu s’afficher. Tes données sont intactes sur cet appareil.'}
      </p>
      <button className="button" type="button" onClick={() => window.location.reload()}>
        Recharger
      </button>
    </Card>
  );
}
