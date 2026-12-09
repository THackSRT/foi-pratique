import { METHODS, hasLocation, type AsrRule, type MethodId } from '../../../domain/prayerTimes';
import { PRAYERS } from '../../../domain/prayers';
import { Card } from '../../../shared/ui';
import { usePrayerSettings } from '../hooks/usePrayerSettings';
import { LocationForm } from './LocationForm';
import '../prayers.css';

/** Réglages des horaires : position, méthode de calcul, ʿAṣr et ajustements à la minute. */
export function PrayerTimesCard() {
  const { settings, update } = usePrayerSettings();

  return (
    <Card title="Horaires de prière">
      <p className="muted">
        Les horaires sont calculés sur l’appareil à partir de la position. Ils peuvent différer de quelques minutes de
        ceux de ta mosquée : choisis la méthode utilisée dans ton pays, puis ajuste chaque prière si besoin.
      </p>
      {hasLocation(settings) && (
        <p>
          Position : <strong>{settings.place || `${settings.latitude}, ${settings.longitude}`}</strong>
        </p>
      )}
      <LocationForm />

      <label className="field">
        <span className="field__label">Méthode de calcul</span>
        <select
          className="field__input"
          value={settings.method}
          onChange={(e) => update({ method: e.target.value as MethodId })}
        >
          {METHODS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field__label">Heure du ʿAṣr</span>
        <select className="field__input" value={settings.asr} onChange={(e) => update({ asr: e.target.value as AsrRule })}>
          <option value="standard">Ombre égale à l’objet (malékites, shāfiʿites, ḥanbalites)</option>
          <option value="hanafi">Ombre double de l’objet (ḥanafites)</option>
        </select>
      </label>

      <fieldset className="adjustments">
        <legend className="field__label">Ajustements (minutes)</legend>
        {PRAYERS.map((p) => (
          <label key={p.id} className="adjustments__item">
            <span>{p.name}</span>
            <input
              type="number"
              inputMode="numeric"
              min={-60}
              max={60}
              className="field__input"
              value={settings.adjustments[p.id]}
              onChange={(e) => {
                const v = Math.max(-60, Math.min(60, Math.round(Number(e.target.value) || 0)));
                update({ adjustments: { ...settings.adjustments, [p.id]: v } });
              }}
            />
          </label>
        ))}
      </fieldset>
    </Card>
  );
}
