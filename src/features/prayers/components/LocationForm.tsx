import { useState } from 'react';
import { usePrayerSettings } from '../hooks/usePrayerSettings';

type GeoState = 'idle' | 'pending' | 'error';

const GEO_ERRORS: Record<number, string> = {
  1: 'Accès à la position refusé. Autorise-le dans le navigateur, ou saisis les coordonnées ci-dessous.',
  2: 'Position introuvable pour le moment. Réessaie, ou saisis les coordonnées.',
  3: 'La recherche de position a pris trop de temps. Réessaie.',
};

/** Choix de la position : géolocalisation de l'appareil ou saisie des coordonnées. */
export function LocationForm() {
  const { settings, update } = usePrayerSettings();
  const [state, setState] = useState<GeoState>('idle');
  const [error, setError] = useState('');
  const [lat, setLat] = useState(settings.latitude?.toString() ?? '');
  const [lon, setLon] = useState(settings.longitude?.toString() ?? '');

  const locate = () => {
    if (!('geolocation' in navigator)) {
      setState('error');
      setError('Ce navigateur ne donne pas la position. Saisis les coordonnées ci-dessous.');
      return;
    }
    setState('pending');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latitude = Math.round(pos.coords.latitude * 1e4) / 1e4;
        const longitude = Math.round(pos.coords.longitude * 1e4) / 1e4;
        setLat(String(latitude));
        setLon(String(longitude));
        update({ latitude, longitude });
        setState('idle');
      },
      (err) => {
        setState('error');
        setError(GEO_ERRORS[err.code] ?? 'Position indisponible.');
      },
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 60 * 60 * 1000 },
    );
  };

  const saveManual = () => {
    const latitude = Number(lat.replace(',', '.'));
    const longitude = Number(lon.replace(',', '.'));
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
      setState('error');
      setError('Coordonnées invalides : latitude entre -90 et 90, longitude entre -180 et 180.');
      return;
    }
    setState('idle');
    update({ latitude, longitude });
  };

  return (
    <div className="location">
      <button className="button" type="button" onClick={locate} disabled={state === 'pending'}>
        {state === 'pending' ? 'Recherche de la position…' : 'Utiliser ma position'}
      </button>
      {state === 'error' && <p className="notice">{error}</p>}

      <details className="location__manual">
        <summary>Saisir les coordonnées</summary>
        <p className="muted">
          Par exemple Dakar : 14,69 et -17,44. On les trouve en touchant longuement un lieu dans une application de cartes.
        </p>
        <div className="location__fields">
          <label className="field">
            <span className="field__label">Latitude</span>
            <input className="field__input" inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} />
          </label>
          <label className="field">
            <span className="field__label">Longitude</span>
            <input className="field__input" inputMode="decimal" value={lon} onChange={(e) => setLon(e.target.value)} />
          </label>
        </div>
        <button className="button button--ghost" type="button" onClick={saveManual}>
          Enregistrer
        </button>
      </details>

      <label className="field">
        <span className="field__label">Nom du lieu (facultatif)</span>
        <input
          className="field__input"
          value={settings.place}
          placeholder="Ma ville"
          onChange={(e) => update({ place: e.target.value })}
        />
      </label>
    </div>
  );
}
