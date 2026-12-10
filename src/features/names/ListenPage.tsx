import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { NAMES } from '../../content/names';
import { activeNameAt, STARTS } from './activeName';
import { PageHeader } from '../../shared/ui';
import { fullTrackUrl, nameAudio } from './nameAudio';
import './names.css';

export function ListenPage() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  // La lecture d'un nom isolé ne doit pas se superposer à la piste continue.
  useEffect(() => {
    nameAudio.stop();
  }, []);

  useEffect(() => {
    if (playing && active) {
      document.getElementById(`ecoute-${active}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [active, playing]);

  const seek = (id: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = STARTS[id - 1];
    void a.play();
  };

  return (
    <>
      <PageHeader
        eyebrow="الأسماء الحسنى"
        title="Écouter les 99 noms"
        subtitle="Le nom prononcé se surligne pendant la lecture. Touche un nom pour y aller."
      />
      <div className="names-player">
        <audio
          ref={audioRef}
          controls
          preload="none"
          src={fullTrackUrl()}
          onTimeUpdate={(e) => setActive(activeNameAt(e.currentTarget.currentTime))}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          Ton navigateur ne sait pas lire l’audio.
        </audio>
      </div>
      <ol className="names-listen">
        {NAMES.map((n) => (
          <li key={n.id} id={`ecoute-${n.id}`}>
            <button type="button" className={`names-listen__item ${active === n.id ? 'is-active' : ''}`} onClick={() => seek(n.id)}>
              <span className="names-card__num">{n.id}</span>
              <span className="names-card__text">
                <span className="names-card__translit">{n.transliteration}</span>
                <span className="names-card__meaning">{n.meaning}</span>
              </span>
              <span className="names-card__arabic" lang="ar" dir="rtl">
                {n.arabic}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <Link to="/noms" className="button button--ghost">
        Retour aux noms
      </Link>
    </>
  );
}
