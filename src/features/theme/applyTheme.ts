import { paletteFor, type ThemeChoice } from '../../domain/theme';
import { themeStore } from './themeStore';

function apply(choice: ThemeChoice) {
  const p = paletteFor(choice);
  const root = document.documentElement.style;
  root.setProperty('--c-green-900', p.deep);
  root.setProperty('--c-green-700', p.main);
  root.setProperty('--c-green-500', p.mid);
  root.setProperty('--c-green-100', p.soft);
  root.setProperty('--c-bg', p.page);
  // Barre d'état du téléphone.
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', p.main);
}

/** Applique la couleur choisie dès le démarrage et à chaque changement. */
export function startTheme() {
  apply(themeStore.get());
  themeStore.subscribe(() => apply(themeStore.get()));
}
