import { backupFileName, createBackup, type Backup } from './backup';

/**
 * Remet le fichier de sauvegarde à l'utilisateur. Sur téléphone, on passe par
 * le menu de partage (Fichiers, Drive, WhatsApp…) quand il accepte les fichiers ;
 * sinon, téléchargement classique.
 */
export async function exportBackup(): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const backup: Backup = createBackup(window.localStorage);
  const name = backupFileName();
  const blob = new Blob([JSON.stringify(backup, null, 1)], { type: 'application/json' });
  const file = new File([blob], name, { type: 'application/json' });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Sauvegarde Foi & pratique' });
      return 'shared';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
      // Partage refusé par le navigateur : on télécharge à la place.
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}
