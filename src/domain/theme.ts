/**
 * Couleurs de l'application. Les jetons `--c-green-*` portent la couleur principale
 * (leur nom vient de la première version, verte) : changer de thème les remplace.
 */
export interface Palette {
  /** Fonds sombres et titres (ex. bandeau du nom du jour). */
  deep: string;
  /** Couleur principale : boutons, barre du haut, éléments actifs. */
  main: string;
  /** Couleur intermédiaire : barres, coches, états réussis. */
  mid: string;
  /** Teinte très claire : pastilles et fonds doux. */
  soft: string;
  /** Fond des pages. */
  page: string;
}

export const PRESETS = {
  vert: { label: 'Vert', palette: { deep: '#123c30', main: '#1f5e4b', mid: '#2f7d64', soft: '#e8f1ec', page: '#faf7f0' } },
  rose: { label: 'Rose', palette: { deep: '#6e1f48', main: '#a4336e', mid: '#c8528c', soft: '#fbe8f1', page: '#fff7fa' } },
  bleu: { label: 'Bleu', palette: { deep: '#153456', main: '#1f4f86', mid: '#3a72b3', soft: '#e7eff8', page: '#f6f9fc' } },
  violet: { label: 'Violet', palette: { deep: '#3b2263', main: '#5a3b97', mid: '#7b5bb5', soft: '#eee9f8', page: '#f9f7fd' } },
  sable: { label: 'Sable', palette: { deep: '#54331a', main: '#87522a', mid: '#ad7440', soft: '#f6ece2', page: '#fbf7f1' } },
} as const satisfies Record<string, { label: string; palette: Palette }>;

export type PresetId = keyof typeof PRESETS;

export interface ThemeChoice {
  preset: PresetId | 'perso';
  /** Couleur choisie à la main (#rrggbb), utilisée si preset vaut « perso ». */
  custom: string;
}

export const DEFAULT_THEME: ThemeChoice = { preset: 'vert', custom: '#a4336e' };

export const isHexColor = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v);

// ---------- couleur personnalisée ----------

function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Déduit une palette complète d'une seule couleur : mêmes proportions de clarté que les thèmes proposés. */
export function paletteFromColor(hex: string): Palette {
  const [h, sat] = hexToHsl(hex);
  // Un gris ou une teinte presque blanche donnerait une application illisible : on garde un minimum de couleur.
  const s = Math.min(0.8, Math.max(0.3, sat));
  return {
    deep: hslToHex(h, s, 0.2),
    main: hslToHex(h, s, 0.33),
    mid: hslToHex(h, s, 0.43),
    soft: hslToHex(h, Math.min(s, 0.6), 0.94),
    page: hslToHex(h, Math.min(s, 0.6), 0.98),
  };
}

export function paletteFor(choice: ThemeChoice): Palette {
  if (choice.preset === 'perso' && isHexColor(choice.custom)) return paletteFromColor(choice.custom);
  return PRESETS[choice.preset === 'perso' ? 'vert' : choice.preset].palette;
}

/** Relit un thème enregistré ; toute valeur inconnue redonne le thème par défaut. */
export function loadTheme(raw: unknown): ThemeChoice {
  if (!raw || typeof raw !== 'object') return DEFAULT_THEME;
  const r = raw as Partial<ThemeChoice>;
  const custom = isHexColor(r.custom) ? r.custom : DEFAULT_THEME.custom;
  if (r.preset === 'perso') return { preset: 'perso', custom };
  if (typeof r.preset === 'string' && r.preset in PRESETS) return { preset: r.preset as PresetId, custom };
  return { ...DEFAULT_THEME, custom };
}
