import { describe, expect, it } from 'vitest';
import { AVAILABLE_SURAHS, surahAudioUrl } from './quranAudio';
import { SURAHS } from './surahs';

describe('sourates', () => {
  it('compte 114 sourates et 6236 versets', () => {
    expect(SURAHS).toHaveLength(114);
    expect(SURAHS.map((s) => s.id)).toEqual(Array.from({ length: 114 }, (_, i) => i + 1));
    expect(SURAHS.reduce((n, s) => n + s.ayat, 0)).toBe(6236);
  });

  it('ne déclare disponibles que des sourates existantes', () => {
    for (const id of AVAILABLE_SURAHS) expect(id >= 1 && id <= 114).toBe(true);
    expect(AVAILABLE_SURAHS.size).toBe(91);
  });

  it('nomme les fichiers sur trois chiffres', () => {
    expect(surahAudioUrl(2)).toMatch(/\/002\.mp3$/);
    expect(surahAudioUrl(114)).toMatch(/\/114\.mp3$/);
  });
});
