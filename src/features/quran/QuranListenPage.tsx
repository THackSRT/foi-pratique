import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AVAILABLE_SURAHS, RECITER, surahAudioUrl } from '../../content/quranAudio';
import { SURAHS, type Surah } from '../../content/surahs';
import { normalize } from '../../domain/adhkarSearch';
import { Card, PageHeader } from '../../shared/ui';
import { quranPlayerStore } from './playerStore';
import './quran.css';

const SAVE_EVERY_S = 5;

const clock = (s: number) => {
  const t = Math.floor(s);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const sec = String(t % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};

const available = SURAHS.filter((s) => AVAILABLE_SURAHS.has(s.id));
const neighbour = (id: number, step: 1 | -1) => {
  const i = available.findIndex((s) => s.id === id);
  return available[i + step]?.id ?? null;
};

/** Écoute de la récitation, sourate par sourate, avec reprise là où on s'était arrêté. */
export function QuranListenPage() {
  const saved = useSyncExternalStore(quranPlayerStore.subscribe, quranPlayerStore.get, quranPlayerStore.get);
  const [current, setCurrent] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const audio = useRef<HTMLAudioElement>(null);
  const lastSave = useRef(0);
  // Position à rétablir au chargement d'une sourate (reprise).
  const resumeAt = useRef(0);

  const surah: Surah | undefined = SURAHS.find((s) => s.id === current);

  const list = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return SURAHS;
    return SURAHS.filter((s) => normalize(`${s.id} ${s.name}`).includes(q) || s.arabic.includes(query.trim()));
  }, [query]);

  const play = (id: number, from = 0) => {
    resumeAt.current = from;
    setError(false);
    setCurrent(id);
    quranPlayerStore.set({ ...quranPlayerStore.get(), surah: id, position: from });
  };

  // Nouvelle sourate : on charge, on se place, on lance.
  useEffect(() => {
    const el = audio.current;
    if (!el || current === null) return;
    el.src = surahAudioUrl(current);
    const onReady = () => {
      if (resumeAt.current > 0 && resumeAt.current < el.duration) el.currentTime = resumeAt.current;
      void el.play().catch(() => {
        // Lecture refusée sans geste de l'utilisateur : le bouton lecture reste disponible.
      });
    };
    el.addEventListener('loadedmetadata', onReady, { once: true });
    el.load();
    return () => el.removeEventListener('loadedmetadata', onReady);
  }, [current]);

  // Commandes de l'écran de verrouillage et du casque.
  useEffect(() => {
    if (!surah || !('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: `${surah.id}. ${surah.name}`,
      artist: RECITER.name,
      album: 'Le Coran',
    });
    const prev = neighbour(surah.id, -1);
    const next = neighbour(surah.id, 1);
    navigator.mediaSession.setActionHandler('previoustrack', prev ? () => play(prev) : null);
    navigator.mediaSession.setActionHandler('nexttrack', next ? () => play(next) : null);
  }, [surah]);

  const savePosition = (force = false) => {
    const el = audio.current;
    if (!el || current === null) return;
    if (!force && Math.abs(el.currentTime - lastSave.current) < SAVE_EVERY_S) return;
    lastSave.current = el.currentTime;
    quranPlayerStore.set({ ...quranPlayerStore.get(), surah: current, position: el.currentTime });
  };

  const onEnded = () => {
    const next = current !== null ? neighbour(current, 1) : null;
    if (saved.continuous && next) play(next);
    else quranPlayerStore.set({ ...quranPlayerStore.get(), position: 0 });
  };

  const resumable = current === null && saved.surah !== null && AVAILABLE_SURAHS.has(saved.surah);
  const resumeSurah = SURAHS.find((s) => s.id === saved.surah);

  return (
    <>
      <PageHeader
        eyebrow="Coran"
        title="Écouter la récitation"
        subtitle={
          <>
            Récitation d’{RECITER.name} (<span lang="ar">{RECITER.arabic}</span>), {AVAILABLE_SURAHS.size} sourates sur 114.
          </>
        }
      />

      {resumable && resumeSurah && (
        <Card className="quran-resume">
          <p>
            Tu t’étais arrêté à <strong>{resumeSurah.name}</strong>
            {saved.position > 0 && <> à {clock(saved.position)}</>}.
          </p>
          <button type="button" className="button" onClick={() => play(resumeSurah.id, saved.position)}>
            Reprendre
          </button>
        </Card>
      )}

      <label className="field">
        <span className="field__label">Chercher une sourate</span>
        <input
          className="field__input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nom ou numéro : Kahf, 36, Mulk…"
        />
      </label>

      <ol className="surah-list">
        {list.map((s) => {
          const ok = AVAILABLE_SURAHS.has(s.id);
          return (
            <li key={s.id}>
              <button
                type="button"
                className={`surah ${s.id === current ? 'is-playing' : ''}`}
                disabled={!ok}
                aria-current={s.id === current ? 'true' : undefined}
                onClick={() => play(s.id)}
              >
                <span className="surah__num">{s.id}</span>
                <span className="surah__text">
                  <strong>{s.name}</strong>
                  <span className="muted">{ok ? `${s.ayat} versets` : 'non disponible'}</span>
                </span>
                <span className="surah__arabic" lang="ar" dir="rtl">
                  {s.arabic}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className={`quran-player ${surah ? 'is-open' : ''}`} aria-hidden={!surah}>
        {surah && (
          <div className="quran-player__head">
            <button
              type="button"
              className="quran-player__skip"
              aria-label="Sourate précédente"
              disabled={!neighbour(surah.id, -1)}
              onClick={() => play(neighbour(surah.id, -1)!)}
            >
              ‹
            </button>
            <div className="quran-player__title">
              <strong>
                {surah.id}. {surah.name}
              </strong>
              <span lang="ar" dir="rtl">
                {surah.arabic}
              </span>
            </div>
            <button
              type="button"
              className="quran-player__skip"
              aria-label="Sourate suivante"
              disabled={!neighbour(surah.id, 1)}
              onClick={() => play(neighbour(surah.id, 1)!)}
            >
              ›
            </button>
          </div>
        )}
        <audio
          ref={audio}
          controls
          preload="metadata"
          className="quran-player__audio"
          onTimeUpdate={() => savePosition()}
          onPause={() => savePosition(true)}
          onEnded={onEnded}
          onError={() => current !== null && setError(true)}
        />
        {error && (
          <p className="quran-player__error" role="alert">
            Cette récitation n’est pas accessible pour l’instant (hors ligne, ou fichiers pas encore hébergés en ligne).
          </p>
        )}
        <label className="quran-player__continuous">
          <input
            type="checkbox"
            checked={saved.continuous}
            onChange={(e) => quranPlayerStore.set({ ...quranPlayerStore.get(), continuous: e.target.checked })}
          />
          Enchaîner la sourate suivante
        </label>
      </div>
    </>
  );
}
