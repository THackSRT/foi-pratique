import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { computeTimes, currentPrayer, hasLocation } from '../../domain/prayerTimes';
import {
  PRAYERS,
  derivedPractices,
  prayerCounts,
  prayerScore,
  prayerStatus,
  statusKey,
  statusValue,
  stepDone,
  stepKey,
  type PrayerId,
  type PrayerStatus,
} from '../../domain/prayers';
import type { PracticeValue } from '../../domain/types';
import { formatLong, fromDateKey, todayKey } from '../../shared/lib/date';
import { Card, PageHeader, ProgressRing } from '../../shared/ui';
import { DayNavigator } from '../tracking/components/DayNavigator';
import { useDayLog } from '../tracking/hooks/useDayLog';
import { LocationForm } from './components/LocationForm';
import { NextPrayerBanner } from './components/NextPrayerBanner';
import { PrayerCard } from './components/PrayerCard';
import { useNow } from './hooks/useNow';
import { usePrayerSettings } from './hooks/usePrayerSettings';
import '../tracking/tracking.css';
import './prayers.css';

export function PrayersPage() {
  const [date, setDate] = useState(todayKey());
  const { log, setValues } = useDayLog(date);
  const { settings } = usePrayerSettings();
  const now = useNow();
  const isToday = date === todayKey(now);

  const times = useMemo(() => computeTimes(settings, fromDateKey(date)), [settings, date]);
  const current = isToday && times ? currentPrayer(times, now) : null;
  const { done, onTime } = prayerCounts(log);
  const score = prayerScore(log);

  // Chaque changement met aussi à jour les pratiques de la feuille de route qui en dépendent.
  const write = (patch: Record<string, PracticeValue>) => {
    const values = { ...log.values, ...patch };
    setValues({ ...patch, ...derivedPractices(values) });
  };
  const setStatus = (id: PrayerId, status: PrayerStatus | null) => write({ [statusKey(id)]: statusValue(status) });
  const setStep = (id: PrayerId, step: string, value: boolean) => write({ [stepKey(id, step)]: value });

  return (
    <>
      <PageHeader eyebrow="Prières" title={formatLong(date)} />

      <DayNavigator date={date} onChange={setDate} />

      {isToday && hasLocation(settings) && <NextPrayerBanner settings={settings} now={now} />}

      {!hasLocation(settings) && (
        <Card title="Horaires selon ta position">
          <p>Indique ta position pour afficher les horaires de prière et la prochaine prière.</p>
          <LocationForm />
          <p className="muted">
            Méthode de calcul et ajustements : <Link to="/reglages">Réglages</Link>.
          </p>
        </Card>
      )}

      <Card className="today-summary">
        <ProgressRing value={score.score} label={`Prière et actes : ${Math.round(score.score * 100)} %`} />
        <div>
          <strong>
            {done}/5 prières · {onTime} à l’heure
          </strong>
          <p className="today-summary__acts">
            {score.acts.done} acte{score.acts.done > 1 ? 's' : ''} d’adoration sur {score.acts.total} autour des prières
          </p>
          <p className="today-summary__hint">
            « La première chose sur laquelle le serviteur sera jugé le Jour de la Résurrection est la prière. »
            <br />
            <span className="muted">Abū Dāwūd 864 ; Tirmidhī 413</span>
          </p>
        </div>
      </Card>

      {times && (
        <p className="sunrise muted">
          Lever du soleil (shurūq) : {new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(times.sunrise)} — fin du temps du Fajr.
        </p>
      )}

      {PRAYERS.map((p) => (
        <PrayerCard
          key={`${date}-${p.id}`}
          prayer={p}
          time={times ? times[p.id] : null}
          status={prayerStatus(log, p.id)}
          isCurrent={current === p.id}
          isStepDone={(step) => stepDone(log, p.id, step)}
          onStatus={(s) => setStatus(p.id, s)}
          onStep={(step, v) => setStep(p.id, step, v)}
        />
      ))}

      <p className="muted prayers__note">
        Surérogatoires d’après le hadith des douze rakʿa (Tirmidhī 415 ; Muslim 728). Chez les malékites, elles sont
        recommandées sans nombre fixé, sauf les deux rakʿa avant le Fajr. Le score compte pour 60 % les cinq prières (à
        l’heure 1, en retard ½, rattrapée ¼) et pour 40 % les actes qui les accompagnent ; il entre dans le score de la
        journée, de la semaine et du parcours.
      </p>
    </>
  );
}
