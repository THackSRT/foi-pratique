import { useSyncExternalStore } from 'react';
import { isHexColor, PRESETS, type PresetId } from '../../domain/theme';
import { Card } from '../../shared/ui';
import { themeStore } from './themeStore';
import './theme.css';

/** Réglages : choix de la couleur de l'application. */
export function ThemeCard() {
  const theme = useSyncExternalStore(themeStore.subscribe, themeStore.get, themeStore.get);
  const choose = (preset: PresetId) => themeStore.set({ ...theme, preset });

  return (
    <Card title="Couleur de l’application">
      <div className="theme-swatches" role="radiogroup" aria-label="Couleur de l’application">
        {(Object.entries(PRESETS) as [PresetId, (typeof PRESETS)[PresetId]][]).map(([id, p]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={theme.preset === id}
            aria-label={p.label}
            className={`theme-swatch ${theme.preset === id ? 'is-selected' : ''}`}
            style={{ background: p.palette.main }}
            onClick={() => choose(id)}
          >
            <span>{p.label}</span>
          </button>
        ))}
        <label
          className={`theme-swatch theme-swatch--custom ${theme.preset === 'perso' ? 'is-selected' : ''}`}
          style={{ background: theme.preset === 'perso' ? theme.custom : undefined }}
        >
          <span>Autre</span>
          <input
            type="color"
            aria-label="Choisir une autre couleur"
            value={isHexColor(theme.custom) ? theme.custom : '#a4336e'}
            onChange={(e) => themeStore.set({ preset: 'perso', custom: e.target.value })}
          />
        </label>
      </div>
      <p className="muted">La couleur est propre à cet appareil.</p>
    </Card>
  );
}
