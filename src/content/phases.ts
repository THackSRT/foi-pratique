import type { Phase } from '../domain/types';

export const PHASES: Phase[] = [
  {
    id: 1,
    title: 'Fondations',
    subtitle: 'Réparer et stabiliser',
    months: 'Mois 0 à 3',
    goals: [
      'Les cinq prières, toutes, à l’heure',
      'Les formules après la prière et le sayyid al-istighfār',
      'Une page de Coran par jour avec sa traduction',
      'Un repentir sincère et le rattrapage des jeûnes dus',
    ],
    study: [
      'Précis d’initiation de son école (al-Akhḍarī pour les malékites)',
      'Croyance : les six piliers de la foi (hadith de Jibrīl)',
      'Les Quarante hadiths d’al-Nawawī',
    ],
    indicators: [
      { practiceId: 'prieres', minRate: 1, label: '5 prières à l’heure chaque jour' },
      { practiceId: 'adhkar-apres-priere', minRate: 0.8, label: 'Formules après la prière' },
    ],
  },
  {
    id: 2,
    title: 'Consolidation',
    subtitle: 'Les sunan et le Coran',
    months: 'Mois 3 à 6',
    goals: [
      'Les deux rakʿa du Fajr, puis les autres surérogatoires',
      'Les formules du matin et du soir',
      'Le shafʿ et le witr',
      'Une lecture régulière du Coran et la mémorisation',
      'Trois jours de jeûne par mois, l’aumône et les liens de parenté',
    ],
    study: [
      'Al-Murshid al-Muʿīn (croyance et fiqh) ou l’équivalent de son école',
      'La biographie du Prophète ﷺ (Le Nectar cacheté)',
      'Riyāḍ al-Ṣāliḥīn',
    ],
    indicators: [
      { practiceId: 'raghiba-fajr', minRate: 0.8, label: 'Deux rakʿa du Fajr' },
      { practiceId: 'adhkar-matin', minRate: 0.7, label: 'Formules du matin' },
      { practiceId: 'witr', minRate: 0.8, label: 'Shafʿ et witr' },
    ],
  },
  {
    id: 3,
    title: 'Approfondissement',
    subtitle: 'La nuit et le cœur',
    months: 'Mois 6 à 12',
    goals: [
      'La prière de nuit, même courte',
      'Le ḍuḥā et le tasbīḥ quotidien',
      'Le tafsīr de la page du jour',
      'Travailler deux défauts du cœur',
    ],
    study: [
      'La Risāla d’Ibn Abī Zayd ou l’équivalent de son école',
      'Un tafsīr abrégé (al-Saʿdī)',
      'Al-Dāʾ wa al-Dawāʾ d’Ibn al-Qayyim',
    ],
    indicators: [
      { practiceId: 'qiyam', minRate: 0.4, label: 'Prière de nuit (3 nuits sur 7)' },
      { practiceId: 'duha', minRate: 0.6, label: 'Prière du ḍuḥā' },
    ],
  },
  {
    id: 4,
    title: 'Vers l’iḥsān',
    subtitle: 'Durer et transmettre',
    months: 'Au-delà de 12 mois',
    goals: [
      'Une lecture complète du Coran par mois',
      'La retraite à la mosquée (iʿtikāf) en Ramaḍān',
      'Le calendrier des jeûnes annuels',
      'Transmettre ce que l’on a appris',
    ],
    study: [
      'Le précis avancé de son école (Khalīl pour les malékites)',
      'Jāmiʿ al-ʿUlūm wa al-Ḥikam d’Ibn Rajab',
    ],
    indicators: [{ practiceId: 'juz', minRate: 0.8, label: 'Un juzʾ par jour' }],
  },
];

export function getPhase(id: number): Phase {
  const phase = PHASES.find((p) => p.id === id);
  if (!phase) throw new Error(`Phase inconnue : ${id}`);
  return phase;
}
