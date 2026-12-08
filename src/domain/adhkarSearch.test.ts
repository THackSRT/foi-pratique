import { describe, expect, it } from 'vitest';
import { ADHKAR } from '../content/adhkar';
import { normalize, searchAdhkar } from './adhkarSearch';

describe('recherche dans les invocations', () => {
  it('ignore accents et diacritiques', () => {
    expect(normalize('Ṣalāt — Été')).toBe('salat — ete');
    expect(normalize('بِسْمِ')).toBe('بسم');
  });

  it('trouve par occasion, en français, sans accents', () => {
    const ids = searchAdhkar(ADHKAR, 'mosquee').map((d) => d.id);
    expect(ids).toContain('mosquee-entree');
    expect(ids).toContain('mosquee-sortie');
  });

  it('trouve les deux formules de la maison', () => {
    const ids = searchAdhkar(ADHKAR, 'maison').map((d) => d.id);
    expect(ids).toEqual(expect.arrayContaining(['maison-entree', 'maison-sortie']));
  });

  it('trouve par translittération et par texte arabe non vocalisé', () => {
    expect(searchAdhkar(ADHKAR, 'ghufranak').map((d) => d.id)).toContain('toilettes-sortie');
    expect(searchAdhkar(ADHKAR, 'غفرانك').map((d) => d.id)).toContain('toilettes-sortie');
  });

  it('exige tous les mots et ne renvoie rien pour une recherche vide', () => {
    expect(searchAdhkar(ADHKAR, '   ')).toEqual([]);
    expect(searchAdhkar(ADHKAR, 'pluie bienfaisante').map((d) => d.id)).toEqual(['pluie']);
  });
});
