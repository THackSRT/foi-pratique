import { Link } from 'react-router-dom';
import { OTHER_PRAYERS, otherPrayerKey } from '../../content/tracks';
import { FRIDAY_PRACTICE, NAFL_STEPS } from '../../domain/prayers';
import { Card } from '../../shared/ui';
import { PrayerStatsCard } from '../tracking/components/PrayerStatsCard';
import { useDayLogs } from '../tracking/hooks/useDayLogs';
import { StepChecks } from './components/StepChecks';
import { TrackPractices } from './components/TrackPractices';
import { useTrackDay } from './hooks/useTrackDay';
import { TrackDayLayout } from './TrackDayLayout';
import { TrackWeekPage } from './TrackWeekPage';

// ---------- Coran ----------

export function CoranDayPage() {
  const day = useTrackDay('coran');
  return (
    <TrackDayLayout
      track="coran"
      day={day}
      subtitle="« Le meilleur d’entre vous est celui qui apprend le Coran et l’enseigne. » (Bukhārī 5027)"
    >
      <TrackPractices track="coran" phase={day.phase} date={day.date} log={day.log} onChange={day.setPractice} />
    </TrackDayLayout>
  );
}

export const CoranWeekPage = () => <TrackWeekPage track="coran" />;

// ---------- Étude ----------

export function EtudeDayPage() {
  const day = useTrackDay('etude');
  return (
    <TrackDayLayout
      track="etude"
      day={day}
      subtitle="« Celui qui emprunte un chemin pour rechercher la science, Allah lui facilite un chemin vers le Paradis. » (Muslim 2699)"
    >
      <TrackPractices track="etude" phase={day.phase} date={day.date} log={day.log} onChange={day.setPractice} />
      <p className="muted">
        Les livres conseillés pour ta phase sont dans la <Link to="/bibliotheque">bibliothèque</Link>.
      </p>
    </TrackDayLayout>
  );
}

export const EtudeWeekPage = () => <TrackWeekPage track="etude" />;

// ---------- Surérogatoires ----------

export function SurerogatoiresDayPage() {
  const day = useTrackDay('prieres');
  return (
    <TrackDayLayout track="prieres" day={day} subtitle="Surérogatoires : sunan rawātib, witr, ḍuḥā, prière de nuit et autres prières.">
      <StepChecks
        title="Autour des prières obligatoires"
        log={day.log}
        steps={NAFL_STEPS}
        onStep={day.setStep}
        hint="Les mêmes cases que dans les cartes de prière : cocher ici ou là revient au même."
      />
      <TrackPractices
        track="prieres"
        phase={day.phase}
        date={day.date}
        log={day.log}
        onChange={day.setPractice}
        title="Dans la journée et la nuit"
        exclude={[FRIDAY_PRACTICE]}
      />
      <Card title="Autres prières">
        <p className="muted">À noter quand l’occasion se présente : elles n’entrent pas dans le score.</p>
        <ul className="practice-list">
          {OTHER_PRAYERS.map((o) => (
            <li key={o.id} className="practice">
              <label className="practice__check">
                <input
                  type="checkbox"
                  checked={day.log.values[otherPrayerKey(o.id)] === true}
                  onChange={(e) => day.setPractice(otherPrayerKey(o.id), e.target.checked)}
                />
                <span className="practice__box" aria-hidden="true" />
                <span className="practice__text">
                  <span className="practice__label">{o.label}</span>
                  <span className="practice__ref">{o.reference}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </Card>
    </TrackDayLayout>
  );
}

// ---------- Invocations (semaine) ----------

export const InvocationsWeekPage = () => <TrackWeekPage track="invocations" />;

// ---------- Prières (semaine) ----------

function PrayerWeekStats({ days }: { days: string[] }) {
  const { logs } = useDayLogs(days[0], days[6]);
  return <PrayerStatsCard logs={logs} dates={days} />;
}

export const PrieresWeekPage = () => <TrackWeekPage track="prieres">{(days) => <PrayerWeekStats days={days} />}</TrackWeekPage>;
