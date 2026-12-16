import { describe, expect, it } from 'vitest';
import { APPS } from '../app/navigation';
import { PRACTICES } from './practices';
import { OTHER_PRAYERS, TRACKS } from './tracks';

describe('applications de suivi', () => {
  it('chaque pratique est rattachée à une application connue', () => {
    const ids = new Set(TRACKS.map((t) => t.id));
    for (const p of PRACTICES) expect(ids.has(p.track), p.id).toBe(true);
  });

  it('chaque application de suivi a sa place dans la navigation', () => {
    for (const t of TRACKS) {
      expect(APPS.some((a) => a.base === t.path), t.id).toBe(true);
    }
  });

  it('chaque application de suivi a au moins une pratique du parcours', () => {
    for (const t of TRACKS) expect(PRACTICES.some((p) => p.track === t.id), t.id).toBe(true);
  });

  it('les autres prières ont un identifiant unique et une référence', () => {
    expect(new Set(OTHER_PRAYERS.map((o) => o.id)).size).toBe(OTHER_PRAYERS.length);
    for (const o of OTHER_PRAYERS) expect(o.reference).not.toBe('');
  });
});
