import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { RIWAYAT } from '../../domain/reading/riwaya';
import { Card } from '../../shared/ui';
import { useReading } from './useReading';
import './reading.css';

/** Réglages : lecture (riwāya) suivie par « Lire le Coran ». */
export function RiwayaCard() {
  const { riwaya, setRiwaya } = useReading();
  const { hash } = useLocation();
  // Lien « Changer » de l'application : on arrive directement sur ce réglage.
  useEffect(() => {
    if (hash !== '#lecture') return;
    const frame = requestAnimationFrame(() => document.getElementById('lecture')?.scrollIntoView({ block: 'center' }));
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  return (
    <div id="lecture" className="riwaya-setting">
      <Card title="Lecture du Coran">
        <div className="riwaya-choice" role="radiogroup" aria-label="Lecture du Coran">
          {RIWAYAT.map((r) => (
            <label key={r.id} className={riwaya === r.id ? 'is-selected' : ''}>
              <input type="radio" name="riwaya" checked={riwaya === r.id} onChange={() => setRiwaya(r.id)} />
              <strong>{r.full}</strong>
              <small>{r.where}</small>
            </label>
          ))}
        </div>
        <p className="muted">
          Change le texte, les leçons et les règles de « Lire le Coran ». Tes leçons terminées sont gardées ; les sourates lues
          se comptent à part pour chaque lecture.
        </p>
      </Card>
    </div>
  );
}
