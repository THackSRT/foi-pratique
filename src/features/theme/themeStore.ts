import { loadTheme, type ThemeChoice } from '../../domain/theme';
import { createLocalStore } from '../../shared/lib/localStore';

/** Couleur choisie : propre à l'appareil, non synchronisée (chacun peut avoir la sienne). */
export const themeStore = createLocalStore<ThemeChoice>('foi-pratique:theme', loadTheme);
