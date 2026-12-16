import type { TrackId } from '../domain/types';

/**
 * Applications de suivi reliées par le parcours : la phase en cours décide des
 * pratiques actives dans chacune, et le parcours les regroupe.
 */
export interface TrackInfo {
  id: TrackId;
  label: string;
  /** Adresse de l'application. */
  path: string;
  description: string;
}

export const TRACKS: TrackInfo[] = [
  {
    id: 'prieres',
    label: 'Prières',
    path: '/prieres',
    description: 'Les cinq prières, les surérogatoires (sunan, witr, ḍuḥā, nuit), le vendredi, les horaires et leurs rappels.',
  },
  {
    id: 'invocations',
    label: 'Invocations',
    path: '/invocations',
    description: 'Adhkār du matin et du soir, istighfār, tes propres invocations et les formules authentiques.',
  },
  {
    id: 'coran',
    label: 'Coran',
    path: '/coran',
    description: 'Lecture quotidienne, ḥizb, mémorisation, tafsīr et écoute de la récitation.',
  },
  {
    id: 'etude',
    label: 'Étude',
    path: '/etude',
    description: 'Temps d’étude, transmission du savoir et livres conseillés pour ta phase.',
  },
  {
    id: 'aumone',
    label: 'Aumône',
    path: '/aumone',
    description: 'Aumônes et liens de parenté, avec leur historique.',
  },
  {
    id: 'jeune',
    label: 'Jeûne',
    path: '/jeune',
    description: 'Ramadan, jeûnes recommandés du calendrier hégirien et jours à rattraper.',
  },
  {
    id: 'journal',
    label: 'Journal',
    path: '/journal',
    description: 'Bilan du soir, bilan de la semaine et historique.',
  },
];

export function getTrack(id: TrackId): TrackInfo {
  return TRACKS.find((t) => t.id === id)!;
}

/** Autres prières surérogatoires, hors feuille de route : notées sans entrer dans le score. */
export const OTHER_PRAYERS: { id: string; label: string; reference: string }[] = [
  { id: 'tahiyyat-masjid', label: 'Salut de la mosquée (2 rakʿa en entrant)', reference: 'Bukhārī 444 ; Muslim 714' },
  { id: 'apres-wudu', label: 'Deux rakʿa après les ablutions', reference: 'Bukhārī 159 ; Muslim 226' },
  { id: 'istikhara', label: 'Prière de consultation (istikhāra)', reference: 'Bukhārī 1162' },
  { id: 'tawba', label: 'Prière du repentir', reference: 'Abū Dāwūd 1521 ; Tirmidhī 406' },
];

export const otherPrayerKey = (id: string) => `nafl.${id}`;
