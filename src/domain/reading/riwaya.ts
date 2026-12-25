/** Transmission (riwāya) dans laquelle on apprend à lire le Coran. */
export type Riwaya = 'hafs' | 'warsh';

export const RIWAYAT: { id: Riwaya; name: string; full: string; where: string }[] = [
  { id: 'hafs', name: 'Ḥafṣ', full: 'Ḥafṣ ʿan ʿĀṣim', where: 'La plus répandue dans le monde.' },
  { id: 'warsh', name: 'Warsh', full: 'Warsh ʿan Nāfiʿ', where: 'Répandue au Maghreb et en Afrique de l’Ouest.' },
];

export const DEFAULT_RIWAYA: Riwaya = 'hafs';
export const isRiwaya = (v: unknown): v is Riwaya => v === 'hafs' || v === 'warsh';
export const riwayaOf = (id: Riwaya) => RIWAYAT.find((r) => r.id === id)!;
