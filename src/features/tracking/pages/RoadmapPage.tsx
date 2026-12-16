import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getPhase } from '../../../content/phases';
import { PRACTICES } from '../../../content/practices';
import { TRACKS } from '../../../content/tracks';
import { evaluateIndicators, practicesForPhase, streak } from '../../../domain/progress';
import { addDays, dateRange, todayKey } from '../../../shared/lib/date';
import { Card, PageHeader, ProgressBar } from '../../../shared/ui';
import { useSettings } from '../../settings/useSettings';
import { PhaseSelector } from '../components/PhaseSelector';
import { PrayerStatsCard } from '../components/PrayerStatsCard';
import { useDayLogs } from '../hooks/useDayLogs';
import '../tracking.css';

const EVALUATION_DAYS = 28;

export function RoadmapPage() {
  const { settings, setPhase } = useSettings();
  const phase = getPhase(settings.phase);
  const today = todayKey();
  const from = addDays(today, -(EVALUATION_DAYS - 1));
  const dates = useMemo(() => dateRange(from, today), [from, today]);
  const { logs } = useDayLogs(from, today);

  const indicators = evaluateIndicators(phase, PRACTICES, logs, dates);
  const ready = indicators.every((i) => i.met);
  const prayers = PRACTICES.find((p) => p.id === 'prieres')!;
  const prayerStreak = streak(prayers, logs, dates);
  const active = practicesForPhase(PRACTICES, settings.phase);

  return (
    <>
      <PageHeader eyebrow={`Phase ${phase.id} · ${phase.months}`} title={phase.title} subtitle={phase.subtitle} />

      <Card title="Objectifs de la phase">
        <ul className="plain-list">
          {phase.goals.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </Card>

      <Card title={`Indicateurs sur ${EVALUATION_DAYS} jours`}>
        <ul className="indicators">
          {indicators.map((i) => (
            <li key={i.label} className="indicator">
              <div className="indicator__head">
                <span>{i.label}</span>
                <span className={`badge ${i.met ? '' : 'badge--gold'}`}>
                  {Math.round(i.rate * 100)} % / {Math.round(i.minRate * 100)} %
                </span>
              </div>
              <ProgressBar value={i.rate / i.minRate} label={i.label} />
            </li>
          ))}
        </ul>
        <p className={`readiness ${ready ? 'is-ready' : ''}`}>
          {ready && phase.id < 4
            ? 'Les indicateurs sont atteints : tu peux passer à la phase suivante ci-dessous.'
            : 'Ne passe à la phase suivante que lorsque tous les indicateurs sont atteints, quel que soit le temps écoulé.'}
        </p>
      </Card>

      <Card title="Phase en cours">
        <p className="muted">
          Commence par la phase 1, même si tu pratiques déjà certains surérogatoires. Ne passe à la suivante que lorsque
          ses indicateurs sont atteints.
        </p>
        <PhaseSelector value={settings.phase} onChange={(p) => void setPhase(p)} />
      </Card>

      <PrayerStatsCard logs={logs} dates={dates} />

      <Card title="Série en cours">
        <p className="streak">
          <strong>{prayerStreak}</strong> jour{prayerStreak > 1 ? 's' : ''} consécutif{prayerStreak > 1 ? 's' : ''} avec les cinq prières à l’heure.
        </p>
      </Card>

      <Card title="Programme d’étude">
        <ul className="plain-list">
          {phase.study.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <Link to="/bibliotheque">Voir les livres de la phase</Link>
      </Card>

      <Card title={`Pratiques de la phase (${active.length}), par application`}>
        {TRACKS.map((t) => {
          const items = active.filter((p) => p.track === t.id);
          if (items.length === 0) return null;
          return (
            <section key={t.id} className="phase-track">
              <div className="track-group__head">
                <h3>{t.label}</h3>
                {t.path !== '/parcours' && <Link to={t.path}>Ouvrir →</Link>}
              </div>
              <ul className="plain-list">
                {items.map((p) => (
                  <li key={p.id}>
                    {p.label} <span className="muted">— {p.reference}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </Card>
    </>
  );
}
