import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  DEFAULT_LOOKBACK_DAYS,
  debtSummary,
  FAST_TYPES,
  fastOf,
  fastPatch,
  fastStepKey,
  isFasting,
  correctedDebt,
  type FastType,
} from '../../domain/fasting';
import { describeReasons, plannedDays, plannedReasons, planStats } from '../../domain/fastingPlan';
import { FAST_STATUS_LABEL as STATUS_LABEL, fastingDay, formatHijri, hijriMonthDates, hijriOf, RAMADAN } from '../../domain/hijri';
import { computeTimes, hasLocation } from '../../domain/prayerTimes';
import { addDays, dateRange, fromDateKey, todayKey, weekday } from '../../shared/lib/date';
import { Card, PageHeader, ProgressRing } from '../../shared/ui';
import { useHijriOffset } from '../hijri/hijriOffset';
import { useNow } from '../prayers/hooks/useNow';
import { usePrayerSettings } from '../prayers/hooks/usePrayerSettings';
import { useDayLogs } from '../tracking/hooks/useDayLogs';
import { useTrackDay } from '../tracks/hooks/useTrackDay';
import { TrackDayLayout } from '../tracks/TrackDayLayout';
import { TrackWeekPage } from '../tracks/TrackWeekPage';
import { FastBanner } from './components/FastBanner';
import { FastCard } from './components/FastCard';
import { useFastingDoc } from './fastingStores';
import '../prayers/prayers.css';
import './jeune.css';

// ---------- Jour ----------

/** Le jeûne du jour, sur le modèle de la page Prières. */
export function JeuneDayPage() {
  const day = useTrackDay('jeune');
  const { offset } = useHijriOffset();
  const { settings } = usePrayerSettings();
  const { doc } = useFastingDoc();
  const now = useNow();
  const isToday = day.date === todayKey(now);

  const hijri = hijriOf(day.date, offset);
  const info = fastingDay(hijri, weekday(day.date));
  const type = fastOf(day.log.values);
  const planned = describeReasons(plannedReasons(day.date, doc.plan, offset));
  const times = useMemo(() => computeTimes(settings, fromDateKey(day.date)), [settings, day.date]);

  // Mois hégirien du jour affiché : jeûnes notés et jeûnes prévus faits.
  const month = hijriMonthDates(day.date, offset).filter((d) => d <= todayKey(now));
  const { logs: loaded } = useDayLogs(month[0] ?? day.date, month[month.length - 1] ?? day.date);
  // La journée affichée prend sa valeur la plus récente, même avant le rechargement de la plage.
  const logs = new Map(loaded);
  logs.set(day.date, day.log);
  const fastsInMonth = month.filter((d) => {
    const log = logs.get(d);
    return !!log && isFasting(fastOf(log.values));
  }).length;
  const monthPlan = planStats(plannedDays(month, logs, doc.plan, offset), todayKey(now));
  const ring = monthPlan.planned > 0 ? monthPlan.done / monthPlan.planned : isFasting(type) ? 1 : 0;

  const setType = (next: FastType | null) => day.setValues(fastPatch(next, weekday(day.date)));
  const setStep = (id: string, done: boolean) => day.setValues({ [fastStepKey(id)]: done });
  const typeLabel = FAST_TYPES.find((t) => t.id === type)?.label;

  return (
    <TrackDayLayout track="jeune" day={day}>
      {isToday && hasLocation(settings) && info.status !== 'interdit' && <FastBanner settings={settings} now={now} />}

      {!hasLocation(settings) && (
        <Card title="Horaires selon ta position">
          <p className="muted">
            Indique ta position dans <Link to="/prieres/horaires">Prières · Horaires</Link> pour afficher la fin du suḥūr
            et l’heure de l’ifṭār.
          </p>
        </Card>
      )}

      <Card className="today-summary">
        <ProgressRing
          value={ring}
          label={monthPlan.planned > 0 ? `Jeûnes prévus faits : ${monthPlan.done} sur ${monthPlan.planned}` : 'Jeûne du jour'}
        />
        <div>
          <strong>{typeLabel ?? (info.status === 'interdit' ? 'Jour de fête' : 'Pas de jeûne noté')}</strong>
          <p className="today-summary__acts">
            {hijri ? `${formatHijri(hijri)} · ` : ''}
            {fastsInMonth} jour{fastsInMonth > 1 ? 's' : ''} jeûné{fastsInMonth > 1 ? 's' : ''} ce mois
            {monthPlan.planned > 0 ? ` · ${monthPlan.done}/${monthPlan.planned} prévus` : ''}
          </p>
          <p className="today-summary__hint">
            « Le jeûne est à Moi et c’est Moi qui en donne la récompense. »
            <br />
            <span className="muted">Bukhārī 1904 ; Muslim 1151</span>
          </p>
        </div>
      </Card>

      <FastCard
        key={day.date}
        info={info}
        planned={planned}
        type={type}
        times={times}
        isStepDone={(id) => day.log.values[fastStepKey(id)] === true}
        onType={setType}
        onStep={setStep}
      />

      <p className="muted prayers__note">
        Choisis tes jeûnes (lundi, jeudi, jours blancs…) et leur rappel dans l’onglet <Link to="/jeune/suivi">Suivi</Link>.
        Un jour de Ramaḍān non jeûné s’ajoute à l’onglet <Link to="/jeune/rattrapage">Rattrapage</Link> ; un rattrapage
        noté s’en déduit. Le calendrier complet est dans l’application <Link to="/calendrier">Calendrier</Link>.
      </p>
    </TrackDayLayout>
  );
}

// ---------- Semaine ----------

const weekdayLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' });

function FastWeek({ days }: { days: string[] }) {
  const { offset } = useHijriOffset();
  const { doc } = useFastingDoc();
  const { logs } = useDayLogs(days[0], days[6]);
  const today = todayKey();
  const planned = plannedDays(days, logs, doc.plan, offset);
  const stats = planStats(planned, today);
  const fasted = days.filter((d) => isFasting(logs.get(d) ? fastOf(logs.get(d)!.values) : null)).length;

  return (
    <Card title="Jour par jour">
      <p className="muted">
        {fasted} jour{fasted > 1 ? 's' : ''} jeûné{fasted > 1 ? 's' : ''}
        {stats.planned > 0 ? ` · ${stats.done}/${stats.planned} jeûnes prévus faits` : ''}
      </p>
      <ul className="fast-week">
        {days.map((d) => {
          const h = hijriOf(d, offset);
          const info = fastingDay(h, weekday(d));
          const type = logs.get(d) ? fastOf(logs.get(d)!.values) : null;
          const plan = planned.find((p) => p.date === d);
          const done = isFasting(type);
          const label = FAST_TYPES.find((t) => t.id === type)?.label;
          return (
            <li key={d} className={`fast-week__day ${d === today ? 'is-today' : ''}`}>
              <span className={`fast-week__mark ${done ? 'is-done' : type === 'manque' ? 'is-missed' : ''}`} aria-hidden="true">
                {done ? '✓' : type === 'manque' ? '✗' : plan && d < today ? '·' : ''}
              </span>
              <span className="fast-week__text">
                <strong>
                  {weekdayLong.format(fromDateKey(d)).replace(/^./, (c) => c.toUpperCase())}
                  {h ? <span className="muted"> · {formatHijri(h)}</span> : null}
                </strong>
                <span className="muted">
                  {label ?? (plan ? `Prévu : ${describeReasons(plan.reasons)}` : STATUS_LABEL[info.status])}
                  {label && plan ? ` · ${describeReasons(plan.reasons)}` : ''}
                </span>
              </span>
              {d <= today && (
                <Link className="fast-week__link" to={d === today ? '/jeune' : `/jeune?date=${d}`}>
                  {type ? 'Voir' : 'Noter'}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export const JeuneWeekPage = () => <TrackWeekPage track="jeune">{(days) => <FastWeek days={days} />}</TrackWeekPage>;

// ---------- Rattrapage ----------

export function JeuneDebtPage() {
  const { doc: debt, setDebt } = useFastingDoc();
  const { offset } = useHijriOffset();
  const today = todayKey();
  const since = debt.since ?? addDays(today, -DEFAULT_LOOKBACK_DAYS);
  const { logs, loading } = useDayLogs(since, today);
  const summary = debtSummary(debt, logs.values(), since);
  const [draft, setDraft] = useState('');

  // Dernier Ramaḍān sur un peu plus d'un an : jours jeûnés et manqués.
  const lastRamadan = useMemo(() => {
    const days = dateRange(addDays(today, -DEFAULT_LOOKBACK_DAYS), today)
      .map((date) => ({ date, h: hijriOf(date, offset) }))
      .filter((d) => d.h?.month === RAMADAN);
    if (days.length === 0) return null;
    const year = days[days.length - 1].h!.year;
    return { year, dates: days.filter((d) => d.h!.year === year).map((d) => d.date) };
  }, [today, offset]);

  const ramadanStats = lastRamadan && {
    fasted: lastRamadan.dates.filter((d) => {
      const t = logs.get(d) ? fastOf(logs.get(d)!.values) : null;
      return t === 'ramadan';
    }).length,
    missed: lastRamadan.dates.filter((d) => {
      const t = logs.get(d) ? fastOf(logs.get(d)!.values) : null;
      return t === 'manque';
    }).length,
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (draft === '') return;
    setDebt(correctedDebt(Number(draft), since, summary, addDays(today, 1)));
    setDraft('');
  };

  return (
    <>
      <PageHeader
        eyebrow="Jeûne"
        title="Rattrapage"
        subtitle="« … qu’il jeûne ensuite un nombre égal d’autres jours. » (al-Baqara 2:184)"
      />

      <Card title="Jours de Ramaḍān à rattraper">
        <div className="jeune-debt">
          <span className="jeune-debt__count">{loading ? '…' : summary.remaining}</span>
          <span>jour{summary.remaining > 1 ? 's' : ''} restant{summary.remaining > 1 ? 's' : ''}</span>
        </div>
        <p className="jeune-stats muted">
          <span>Manqués notés : {summary.missed}</span>
          <span>Rattrapés notés : {summary.madeUp}</span>
        </p>
        <p className="muted">
          Note chaque jour manqué pendant Ramaḍān et chaque rattrapage dans l’onglet <Link to="/jeune">Jour</Link> : le
          total se met à jour tout seul et suit ton compte.
        </p>
        <form className="jeune-form" onSubmit={save}>
          <label className="field">
            <span className="field__label">Corriger le nombre de jours restants</span>
            <input
              className="field__input"
              inputMode="numeric"
              placeholder={String(summary.remaining)}
              value={draft}
              onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
            />
          </label>
          <button type="submit" className="button" disabled={draft === ''}>
            Enregistrer
          </button>
        </form>
      </Card>

      {lastRamadan && ramadanStats && (
        <Card title={`Ramaḍān ${lastRamadan.year}`}>
          <p className="jeune-stats">
            <span>
              <strong>{ramadanStats.fasted}</strong> jour{ramadanStats.fasted > 1 ? 's' : ''} jeûné
              {ramadanStats.fasted > 1 ? 's' : ''}
            </span>
            <span>
              <strong>{ramadanStats.missed}</strong> manqué{ramadanStats.missed > 1 ? 's' : ''}
            </span>
            <span className="muted">sur {lastRamadan.dates.length} jours</span>
          </p>
        </Card>
      )}

      <Card title="Bon à savoir">
        <ul className="jeune-reasons">
          <li>
            <span>Le rattrapage peut attendre jusqu’au Ramaḍān suivant : ʿĀʾisha rattrapait ses jours en Shaʿbān.</span>
            <span className="jeune-ref">Bukhārī 1950 ; Muslim 1146</span>
          </li>
          <li>
            <span>
              Celui qui ne peut durablement pas jeûner (grand âge, maladie sans espoir de guérison) nourrit un pauvre
              pour chaque jour.
            </span>
            <span className="jeune-ref">al-Baqara 2:184</span>
          </li>
          <li>
            <span>Pour un cas particulier (expiation, vœu, jours oubliés), demande conseil à une personne de science.</span>
          </li>
        </ul>
      </Card>
    </>
  );
}
