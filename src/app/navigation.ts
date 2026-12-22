import type { ComponentType } from 'react';
import { getTrack } from '../content/tracks';
import type { TrackId } from '../domain/types';
import {
  AdhkarIcon,
  BookIcon,
  CalendarIcon,
  CharityIcon,
  ConvertIcon,
  DuaIcon,
  FaithIcon,
  FastIcon,
  HistoryIcon,
  JournalIcon,
  ListenIcon,
  NamesIcon,
  NightIcon,
  PrayerIcon,
  QuranIcon,
  ReadIcon,
  RoadmapIcon,
  StudyIcon,
  TodayIcon,
  WeekIcon,
} from './layout/NavIcons';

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
  /** Groupe sur la page d'accueil. */
  group: 'parcours' | 'quotidien' | 'apprendre';
  /** Autres préfixes d'adresse rattachés à l'application (pages partagées comme /dua, /bibliotheque). */
  aliases?: string[];
}

/** Application de suivi reliée au parcours : un onglet « Jour » et un onglet « Semaine ». */
function trackApp(track: TrackId, mark: string, Icon: ComponentType): NavApp {
  const t = getTrack(track);
  return {
    id: track,
    label: t.label,
    description: t.description,
    base: t.path,
    mark,
    Icon,
    group: 'parcours',
    sections: [
      { id: 'jour', label: 'Jour', title: `${t.label} : aujourd’hui`, Icon: TodayIcon, items: [{ to: t.path, label: 'Jour', end: true }] },
      { id: 'semaine', label: 'Semaine', title: `${t.label} : ma semaine`, Icon: WeekIcon, items: [{ to: `${t.path}/semaine`, label: 'Semaine' }] },
    ],
  };
}

export const APPS: NavApp[] = [
  {
    id: 'parcours',
    label: 'Parcours',
    description: 'Feuille de route en 4 phases : elle relie toutes les applications de suivi.',
    base: '/parcours',
    mark: 'الإحسان',
    Icon: RoadmapIcon,
    group: 'parcours',
    sections: [
      { id: 'jour', label: 'Jour', title: 'Ma journée, par application', Icon: TodayIcon, items: [{ to: '/parcours', label: 'Jour', end: true }] },
      { id: 'semaine', label: 'Semaine', title: 'Ma semaine', Icon: WeekIcon, items: [{ to: '/parcours/semaine', label: 'Semaine' }] },
      { id: 'phases', label: 'Phases', title: 'Ma phase et ses indicateurs', Icon: RoadmapIcon, items: [{ to: '/parcours/phases', label: 'Phases' }] },
      { id: 'foi', label: 'Ma foi', title: 'Mon degré de foi : les 77 branches', Icon: FaithIcon, items: [{ to: '/parcours/foi', label: 'Ma foi' }] },
    ],
  },
  {
    ...trackApp('prieres', 'الصلاة', PrayerIcon),
    sections: [
      { id: 'prieres', label: 'Prières', title: 'Les cinq prières du jour', Icon: PrayerIcon, items: [{ to: '/prieres', label: 'Prières', end: true }] },
      {
        id: 'surerogatoires',
        label: 'Surérogatoires',
        title: 'Prières surérogatoires',
        Icon: NightIcon,
        items: [{ to: '/prieres/surerogatoires', label: 'Surérogatoires' }],
      },
      { id: 'semaine', label: 'Semaine', title: 'Prières : ma semaine', Icon: WeekIcon, items: [{ to: '/prieres/semaine', label: 'Semaine' }] },
      { id: 'horaires', label: 'Horaires', title: 'Horaires et rappels de prière', Icon: HistoryIcon, items: [{ to: '/prieres/horaires', label: 'Horaires' }] },
    ],
  },
  {
    ...trackApp('invocations', 'الأذكار', DuaIcon),
    aliases: ['/dua'],
    sections: [
      { id: 'jour', label: 'Jour', title: 'Invocations : aujourd’hui', Icon: TodayIcon, items: [{ to: '/invocations', label: 'Jour', end: true }] },
      { id: 'semaine', label: 'Semaine', title: 'Invocations : ma semaine', Icon: WeekIcon, items: [{ to: '/invocations/semaine', label: 'Semaine' }] },
      {
        id: 'formules',
        label: 'Formules',
        title: 'Adhkār et invocations authentiques',
        Icon: AdhkarIcon,
        items: [
          { to: '/dua/matin-soir', label: 'Matin et soir' },
          { to: '/dua/apres-priere', label: 'Après la prière' },
          { to: '/dua/ablutions-mosquee', label: 'Ablutions' },
          { to: '/dua/sommeil', label: 'Sommeil' },
          { to: '/dua/maison-repas', label: 'Maison et repas' },
          { to: '/dua/voyage-nature', label: 'Voyage' },
          { to: '/dua/epreuves', label: 'Épreuves' },
          { to: '/dua/relations', label: 'Relations' },
          { to: '/dua/generales', label: 'Générales' },
        ],
      },
    ],
  },
  {
    ...trackApp('coran', 'القرآن', QuranIcon),
    sections: [
      { id: 'jour', label: 'Jour', title: 'Coran : aujourd’hui', Icon: TodayIcon, items: [{ to: '/coran', label: 'Jour', end: true }] },
      { id: 'semaine', label: 'Semaine', title: 'Coran : ma semaine', Icon: WeekIcon, items: [{ to: '/coran/semaine', label: 'Semaine' }] },
      { id: 'ecoute', label: 'Écouter', title: 'Écouter la récitation', Icon: ListenIcon, items: [{ to: '/coran/ecoute', label: 'Écouter' }] },
    ],
  },
  {
    ...trackApp('etude', 'العلم', StudyIcon),
    aliases: ['/bibliotheque'],
    sections: [
      { id: 'jour', label: 'Jour', title: 'Étude : aujourd’hui', Icon: TodayIcon, items: [{ to: '/etude', label: 'Jour', end: true }] },
      { id: 'semaine', label: 'Semaine', title: 'Étude : ma semaine', Icon: WeekIcon, items: [{ to: '/etude/semaine', label: 'Semaine' }] },
      { id: 'livres', label: 'Livres', title: 'Livres conseillés par phase', Icon: BookIcon, items: [{ to: '/bibliotheque', label: 'Livres' }] },
    ],
  },
  {
    ...trackApp('aumone', 'الصدقة', CharityIcon),
    sections: [
      { id: 'jour', label: 'Jour', title: 'Aumône : aujourd’hui', Icon: TodayIcon, items: [{ to: '/aumone', label: 'Jour', end: true }] },
      { id: 'historique', label: 'Historique', title: 'Aumône : historique', Icon: HistoryIcon, items: [{ to: '/aumone/historique', label: 'Historique' }] },
    ],
  },
  {
    ...trackApp('jeune', 'الصيام', FastIcon),
    sections: [
      { id: 'jour', label: 'Jour', title: 'Jeûne : aujourd’hui', Icon: TodayIcon, items: [{ to: '/jeune', label: 'Jour', end: true }] },
      { id: 'semaine', label: 'Semaine', title: 'Jeûne : ma semaine', Icon: WeekIcon, items: [{ to: '/jeune/semaine', label: 'Semaine' }] },
      { id: 'suivi', label: 'Suivi', title: 'Mes jeûnes et leur suivi', Icon: RoadmapIcon, items: [{ to: '/jeune/suivi', label: 'Suivi' }] },
      {
        id: 'rattrapage',
        label: 'Rattrapage',
        title: 'Jours de Ramaḍān à rattraper',
        Icon: HistoryIcon,
        items: [{ to: '/jeune/rattrapage', label: 'Rattrapage' }],
      },
    ],
  },
  {
    ...trackApp('journal', 'المحاسبة', JournalIcon),
    sections: [
      { id: 'soir', label: 'Soir', title: 'Bilan du soir', Icon: TodayIcon, items: [{ to: '/journal', label: 'Soir', end: true }] },
      { id: 'semaine', label: 'Semaine', title: 'Bilan de la semaine', Icon: WeekIcon, items: [{ to: '/journal/semaine', label: 'Semaine' }] },
      { id: 'historique', label: 'Historique', title: 'Historique des bilans', Icon: HistoryIcon, items: [{ to: '/journal/historique', label: 'Historique' }] },
    ],
  },
  {
    id: 'calendrier',
    label: 'Calendrier',
    description: 'Calendrier hégirien : mois en cours, événements de l’année et conversion de dates.',
    base: '/calendrier',
    mark: 'التقويم',
    Icon: CalendarIcon,
    group: 'quotidien',
    sections: [
      { id: 'mois', label: 'Mois', title: 'Le mois hégirien', Icon: CalendarIcon, items: [{ to: '/calendrier', label: 'Mois', end: true }] },
      {
        id: 'evenements',
        label: 'Événements',
        title: 'Événements de l’année',
        Icon: NightIcon,
        items: [{ to: '/calendrier/evenements', label: 'Événements' }],
      },
      {
        id: 'convertir',
        label: 'Convertir',
        title: 'Convertir une date',
        Icon: ConvertIcon,
        items: [{ to: '/calendrier/convertir', label: 'Convertir' }],
      },
    ],
  },
  {
    id: 'lire',
    label: 'Lire le Coran',
    description: 'Apprendre à lire depuis l’alphabet, puis les sourates courtes et le tajwīd.',
    base: '/lire',
    mark: 'اقرأ',
    Icon: ReadIcon,
    group: 'apprendre',
    sections: [
      {
        id: 'lecons',
        label: 'Leçons',
        title: 'Leçons de lecture',
        Icon: BookIcon,
        items: [
          { to: '/lire', label: 'Leçons', end: true },
          { to: '/lire/lettres', label: 'Les lettres' },
        ],
      },
      { id: 'reviser', label: 'Réviser', title: 'Réviser mes cartes', Icon: RoadmapIcon, items: [{ to: '/lire/reviser', label: 'Réviser' }] },
      { id: 'sourates', label: 'Sourates', title: 'Lire les sourates courtes', Icon: QuranIcon, items: [{ to: '/lire/sourates', label: 'Sourates' }] },
      { id: 'tajwid', label: 'Tajwīd', title: 'Règles de tajwīd', Icon: StudyIcon, items: [{ to: '/lire/tajwid', label: 'Tajwīd' }] },
    ],
  },
  {
    id: 'noms',
    label: '99 noms',
    description: 'Apprendre, écouter et réviser les plus beaux noms d’Allah, un jour à la fois.',
    base: '/noms',
    mark: 'الأسماء الحسنى',
    Icon: NamesIcon,
    group: 'apprendre',
    sections: [
      { id: 'aujourdhui', label: 'Aujourd’hui', title: 'Nom du jour', Icon: NamesIcon, items: [{ to: '/noms', label: 'Aujourd’hui', end: true }] },
      {
        id: 'apprendre',
        label: 'Apprendre',
        title: 'Apprendre et écouter les noms',
        Icon: BookIcon,
        items: [
          { to: '/noms/liste', label: 'Les 99 noms' },
          { to: '/noms/ecoute', label: 'Écouter' },
        ],
      },
      {
        id: 'reviser',
        label: 'Réviser',
        title: 'Réviser et suivre ma progression',
        Icon: RoadmapIcon,
        items: [
          { to: '/noms/quiz', label: 'Questionnaire' },
          { to: '/noms/progres', label: 'Progrès' },
        ],
      },
    ],
  },
];

/** Pages communes à toutes les applications, proposées sur la page d'accueil. */
export const TOOLS: { to: string; label: string; description: string }[] = [
  { to: '/compte', label: 'Compte', description: 'Connexion et synchronisation entre tes appareils.' },
  { to: '/rappels', label: 'Rappels', description: 'Une notification au bon moment, pour chaque application.' },
  { to: '/reglages', label: 'Réglages', description: 'Installation de l’application et sauvegarde des données.' },
];

const inside = (pathname: string, to: string) => pathname === to || pathname.startsWith(`${to}/`);

/** Application à laquelle appartient un chemin ; absent sur l'accueil et les pages communes. */
export function appOf(pathname: string): NavApp | undefined {
  return APPS.find((a) => inside(pathname, a.base) || a.aliases?.some((x) => inside(pathname, x)));
}

/** Section d'un chemin : la page la plus précise l'emporte (« /parcours/foi » avant « /parcours »). */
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
