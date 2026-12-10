import type { ComponentType } from 'react';
import { AdhkarIcon, MoreIcon, PrayerIcon, RoadmapIcon } from './layout/NavIcons';

export interface NavLinkItem {
  to: string;
  label: string;
}

/** Onglet de la barre du bas ; ses pages forment le sous-menu affiché en haut de l'écran. */
export interface NavSection {
  id: string;
  label: string;
  title: string;
  Icon: ComponentType;
  items: NavLinkItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'jour',
    label: 'Aujourd’hui',
    title: 'Aujourd’hui : prières et pratiques',
    Icon: PrayerIcon,
    items: [
      { to: '/', label: 'Prières' },
      { to: '/journee', label: 'Pratiques' },
      { to: '/semaine', label: 'Semaine' },
    ],
  },
  {
    id: 'progres',
    label: 'Progrès',
    title: 'Mon parcours et mon degré de foi',
    Icon: RoadmapIcon,
    items: [
      { to: '/parcours', label: 'Parcours' },
      { to: '/degres', label: 'Ma foi' },
    ],
  },
  {
    id: 'adhkar',
    label: 'Adhkār',
    title: 'Adhkār, invocations, 99 noms et rappels',
    Icon: AdhkarIcon,
    items: [
      { to: '/adhkar', label: 'Invocations' },
      { to: '/noms', label: '99 noms' },
      { to: '/rappels', label: 'Rappels' },
    ],
  },
  {
    id: 'plus',
    label: 'Plus',
    title: 'Bibliothèque et réglages',
    Icon: MoreIcon,
    items: [
      { to: '/bibliotheque', label: 'Bibliothèque' },
      { to: '/reglages', label: 'Réglages' },
    ],
  },
];

/** Section à laquelle appartient un chemin (sans les paramètres). */
export function sectionOf(pathname: string): NavSection | undefined {
  // Les pages d'une rubrique (/noms/quiz) restent dans la section de leur page d'accueil (/noms).
  const inside = (to: string) => pathname === to || (to !== '/' && pathname.startsWith(`${to}/`));
  return NAV_SECTIONS.find((s) => s.items.some((i) => inside(i.to)));
}
