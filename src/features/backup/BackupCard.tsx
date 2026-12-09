import { useEffect, useRef, useState } from 'react';
import { Card } from '../../shared/ui';
import { BackupError, countDays, lastBackupDate, markBackupDone, parseBackup, restoreBackup } from './backup';
import { exportBackup } from './backupFile';
import { isStoragePersistent } from './persistentStorage';
import './backup.css';

const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

function daysSince(d: Date) {
  return Math.floor((Date.now() - d.getTime()) / 86_400_000);
}

/** Sauvegarde et restauration des données de l'appareil. */
export function BackupCard() {
  const [last, setLast] = useState(() => lastBackupDate(window.localStorage));
  const [persistent, setPersistent] = useState<boolean | null>(null);
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void isStoragePersistent().then(setPersistent);
  }, []);

  const save = async () => {
    setMessage(null);
    const result = await exportBackup();
    if (result === 'cancelled') return;
    markBackupDone(window.localStorage);
    setLast(new Date());
    setMessage({
      kind: 'ok',
      text:
        result === 'shared'
          ? 'Sauvegarde créée. Garde-la dans un endroit sûr (Fichiers, Drive, e-mail…).'
          : 'Sauvegarde téléchargée. Garde le fichier dans un endroit sûr.',
    });
  };

  const restore = async (file: File | undefined) => {
    if (!file) return;
    setMessage(null);
    try {
      const backup = parseBackup(await file.text());
      const days = countDays(backup);
      const when = backup.createdAt ? ` du ${dateFmt.format(new Date(backup.createdAt))}` : '';
      const ok = window.confirm(
        `Restaurer la sauvegarde${when} (${days} jour${days > 1 ? 's' : ''} suivi${days > 1 ? 's' : ''}) ?\n\n` +
          'Pour chaque jour, la version la plus récente est gardée : rien de plus récent sur cet appareil ne sera perdu.',
      );
      if (!ok) return;
      restoreBackup(window.localStorage, backup);
      window.location.reload();
    } catch (e) {
      setMessage({ kind: 'error', text: e instanceof BackupError ? e.message : 'La restauration a échoué.' });
    } finally {
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const old = !last || daysSince(last) >= 7;

  return (
    <Card title="Mes données">
      <p>
        Ton suivi est enregistré sur cet appareil. Si tu supprimes l’application ou les données du navigateur, il est
        effacé : fais une sauvegarde de temps en temps, et avant toute réinstallation.
      </p>

      <p className={`backup__status ${old ? 'is-old' : ''}`}>
        {last
          ? `Dernière sauvegarde : ${dateFmt.format(last)}${old ? ` (il y a ${daysSince(last)} jours)` : ''}.`
          : 'Aucune sauvegarde pour l’instant.'}
        {persistent === true && ' Le navigateur protège ces données.'}
      </p>

      <div className="backup__actions">
        <button className="button" type="button" onClick={() => void save()}>
          Sauvegarder mes données
        </button>
        <button className="button button--ghost" type="button" onClick={() => fileInput.current?.click()}>
          Restaurer une sauvegarde
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => void restore(e.target.files?.[0])}
        />
      </div>

      {message && <p className={message.kind === 'error' ? 'notice' : 'backup__ok'}>{message.text}</p>}

      <p className="muted backup__hint">
        Pour ne plus jamais dépendre d’un seul appareil, active la synchronisation (carte « Compte et
        synchronisation ») : tes données sont alors gardées en ligne.
      </p>
    </Card>
  );
}
