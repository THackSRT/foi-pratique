import type { ComponentType } from 'react';
import { AdhkarIcon, DuaIcon, NamesIcon, PrayerIcon, RoadmapIcon } from './layout/NavIcons';

export interface NavLinkItem {
  to: string;
  label: string;
  /** Actif seulement sur l'adresse exacte (page d'accueil d'une application). */
  end?: boolean;
}

/** Onglet de la barre du bas ; ses pages forment le sous-menu affiché en haut de l'écran. */
export interface NavSection {
  id: string;
  label: string;
  title: string;
  Icon: ComponentType;
  items: NavLinkItem[];
}

/** Une application de la super-app : son propre préfixe d'adresse et ses propres sections. */
export interface NavApp {
  id: string;
  label: string;
  /** Ligne d'accroche affichée sur la page d'accueil. */
  description: string;
  /** Préfixe commun à toutes ses adresses (« /suivi »). */
  base: string;
  /** Texte arabe décoratif de la carte. */
  mark: string;
  Icon: ComponentType;
  sections: NavSection[];
}

export const APPS: NavApp[] = [
  {
    id: 'suivi',
    label: 'Suivi',
    description: 'Prières du jour, pratiques, invocations personnelles, semaine et progression.',
    base: '/suivi',
    mark: 'الصلاة',
    Icon: PrayerIcon,
    sections: [
      {
        id: 'jour',
        label: 'Aujourd’hui',
        title: 'Aujourd’hui : prières, pratiques et invocations',
        Icon: PrayerIcon,
        items: [
          { to: '/suivi', label: 'Prières', end: true },
          { to: '/suivi/pratiques', label: 'Pratiques' },
          { to: '/suivi/invocations', label: 'Invocations' },
          { to: '/suivi/semaine', label: 'Semaine' },
        ],
      },
      {
        id: 'progres',
        label: 'Progrès',
        title: 'Mon parcours et mon degré de foi',
        Icon: RoadmapIcon,
        items: [
          { to: '/suivi/parcours', label: 'Parcours' },
          { to: '/suivi/degres', label: 'Ma foi' },
        ],
      },
    ],
  },
  {
    id: 'dua',
    label: 'Dua',
    description: 'Adhkār et invocations authentiques, avec texte arabe, sens et référence.',
    base: '/dua',
    mark: 'الدعاء',
    Icon: DuaIcon,
    sections: [
      {
        id: 'dua',
        label: 'Dua',
        title: 'Adhkār et invocations',
        Icon: AdhkarIcon,
        items: [{ to: '/dua', label: 'Invocations', end: true }],
      },
    ],
  },
  {
    id: 'noms',
    label: '99 noms',
    description: 'Apprendre, écouter et réviser les plus beaux noms d’Allah, un jour à la fois.',
    base: '/noms',
    mark: 'الأسماء الحسنى',
    Icon: NamesIcon,
    sections: [
      {
        id: 'noms',
        label: '99 noms',
        title: 'Les 99 noms d’Allah',
        Icon: NamesIcon,
        items: [
          { to: '/noms', label: 'Aujourd’hui', end: true },
          { to: '/noms/liste', label: 'Apprendre' },
          { to: '/noms/quiz', label: 'Réviser' },
          { to: '/noms/progres', label: 'Progrès' },
          { to: '/noms/ecoute', label: 'Écouter' },
        ],
      },
    ],
  },
];

/** Pages communes à toutes les applications, proposées sur la page d'accueil. */
export const TOOLS: { to: string; label: string; description: string }[] = [
  { to: '/rappels', label: 'Rappels', description: 'Une notification au bon moment, pour chaque application.' },
  { to: '/bibliotheque', label: 'Bibliothèque', description: 'Livres conseillés, classés par phase.' },
  { to: '/reglages', label: 'Réglages', description: 'Phase en cours, compte, installation et sauvegarde.' },
];

const inside = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`);

/** Application à laquelle appartient un chemin ; absent sur l'accueil et les pages communes. */
export function appOf(pathname: string): NavApp | undefined {
  return APPS.find((a) => inside(pathname, a.base));
}

/** Section d'un chemin : la page la plus précise l'emporte (« /suivi/degres » avant « /suivi »). */
export function sectionOf(pathname: string): NavSection | undefined {
  let best: { section: NavSection; length: number } | undefined;
  for (const app of APPS) {
    for (const section of app.sections) {
      for (const item of section.items) {
        if (inside(pathname, item.to) && (!best || item.to.length > best.length)) {
          best = { section, length: item.to.length };
        }
      }
    }
  }
  return best?.section;
}
