import { describe, expect, it } from 'vitest';
import { ADHKAR, DHIKR_CATEGORIES } from './adhkar';
import { BOOKS } from './books';
import { PHASES } from './phases';
import { PRACTICES } from './practices';

const unique = (ids: string[]) => new Set(ids).size === ids.length;

describe('intégrité du contenu', () => {
  it('les identifiants sont uniques', () => {
    expect(unique(PRACTICES.map((p) => p.id))).toBe(true);
    expect(unique(ADHKAR.map((d) => d.id))).toBe(true);
    expect(unique(BOOKS.map((b) => b.id))).toBe(true);
  });

  it('chaque indicateur de phase vise une pratique existante de cette phase ou d’avant', () => {
    for (const phase of PHASES) {
      for (const indicator of phase.indicators) {
        const practice = PRACTICES.find((p) => p.id === indicator.practiceId);
        expect(practice, indicator.practiceId).toBeDefined();
        expect(practice!.phase).toBeLessThanOrEqual(phase.id);
      }
    }
  });

  it('chaque formule a un texte arabe, une traduction et une référence', () => {
    for (const d of ADHKAR) {
      expect(d.arabic.length, d.id).toBeGreaterThan(0);
      expect(d.translation.length, d.id).toBeGreaterThan(0);
      expect(d.reference.length, d.id).toBeGreaterThan(0);
    }
  });

  it('chaque formule appartient à une catégorie affichée, et chaque catégorie a des formules', () => {
    const ids = DHIKR_CATEGORIES.map((c) => c.id);
    for (const d of ADHKAR) expect(ids, d.id).toContain(d.category);
    for (const id of ids) expect(ADHKAR.some((d) => d.category === id), id).toBe(true);
  });

  it('aucun texte arabe n’attend de vérification', () => {
    expect(ADHKAR.filter((d) => d.toVerify).map((d) => d.id)).toEqual([]);
  });

  it('chaque livre propose un lien gratuit ou une référence d’achat', () => {
    for (const b of BOOKS) expect(Boolean(b.freeUrl || b.purchase), b.id).toBe(true);
  });

  it('les compteurs ont un maximum', () => {
    for (const p of PRACTICES.filter((x) => x.kind === 'count')) expect(p.max, p.id).toBeGreaterThan(0);
  });
});
