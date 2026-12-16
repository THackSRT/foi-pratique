import { Link } from 'react-router-dom';
import { FAST_KINDS, hasPlan, type FastKind } from '../../domain/fasting';
import {
  describeReasons,
  lastShawwal,
  planStats,
  plannedDays,
  SHAWWAL_GOAL,
  shawwalDone,
  upcomingPlanned,
} from '../../domain/fastingPlan';
import { FAST_STATUS_LABEL as STATUS_LABEL, fastingPeriods, formatHijri, HIJRI_MONTHS, hijriMonthDates, hijriOf } from '../../domain/hijri';
import { addDays, dateRange, daysBetween, formatLong, fromDateKey, todayKey, weekday } from '../../shared/lib/date';
import { Card, PageHeader, ProgressBar } from '../../shared/ui';
import { useHijriOffset } from '../hijri/hijriOffset';
import { FastingRemindersCard } from '../reminders/components/FastingRemindersCard';
import '../reminders/reminders.css';
import { useDayLogs } from '../tracking/hooks/useDayLogs';
import { useFastingDoc } from './fastingStores';
import './jeune.css';

const HISTORY_DAYS = 90;
const PERIOD_DAYS = 120;
const shortDate = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const formatShort = (key: string) => shortDate.format(fromDateKey(key));
const RECENT_COUNT = 10;

const pct = (done: number, total: number) => (total ? Math.round((done / total) * 100) : 0);
const when = (today: string, date: string) => {
  const n = daysBetween(today, date);
  if (n === 0) return 'aujourd’hui';
  if (n === 1) return 'demain';
  if (n === -1) return 'hier';
  return n > 0 ? `dans ${n} jours` : `il y a ${-n} jours`;
};

/** « Mes jeûnes » : choisir ceux que l'on s'engage à faire, puis suivre ce qui a été fait. */
export function JeunePlanPage() {
  const { doc, setPlan } = useFastingDoc();
  const { offset } = useHijriOffset();
  const plan = doc.plan;
  const today = todayKey();
  const from = addDays(today, -(HISTORY_DAYS - 1));
  const { logs } = useDayLogs(from, today);
  const shawwal = plan.shawwal ? lastShawwal(today, offset) : null;
  const { logs: shawwalLogs } = useDayLogs(shawwal?.dates[0] ?? today, shawwal?.dates[shawwal.dates.length - 1] ?? today);

  const toggle = (id: FastKind, on: boolean) => setPlan({ ...plan, [id]: on });
  const active = hasPlan(plan);

  // Bilans : mois hégirien en cours et 90 derniers jours.
  const days = plannedDays(dateRange(from, today), logs, plan, offset);
  const total = planStats(days, today);
  const monthDates = hijriMonthDates(today, offset).filter((d) => d <= today && d >= from);
  const month = planStats(
    days.filter((d) => monthDates.includes(d.date)),
    today,
  );
  const hijri = hijriOf(today, offset);
  const recent = days.filter((d) => d.date < today || d.done).slice(-RECENT_COUNT).reverse();
  const todayPlanned = days.find((d) => d.date === today);
  const upcoming = active ? upcomingPlanned(today, plan, offset, 5) : [];
  const shawwalCount = shawwal ? shawwalDone(shawwal.dates, shawwalLogs) : 0;
  const periods = fastingPeriods(dateRange(today, addDays(today, PERIOD_DAYS - 1)), offset, weekday);
  const hijriLabel = (key: string) => {
    const h = hijriOf(key, offset);
    return h ? formatHijri(h) : '';
  };

  return (
    <>
      <PageHeader
        eyebrow="Jeûne"
        title="Mes jeûnes"
        subtitle="« L’œuvre la plus aimée d’Allah est la plus régulière, même si elle est petite. » (Bukhārī 6464 ; Muslim 783)"
      />

      <Card title="Les jeûnes que je veux faire">
        <p className="muted">
          Active ceux que tu t’engages à faire : ils sont suivis ici, marqués dans le calendrier et rappelés la veille si
          tu le souhaites. Ce choix suit ton compte.
        </p>
        <ul className="prayer-reminders">
          {FAST_KINDS.map((k) => (
            <li key={k.id}>
              <label className="reminder__toggle">
                <input type="checkbox" role="switch" checked={plan[k.id]} onChange={(e) => toggle(k.id, e.target.checked)} />
                <span className="reminder__switch" aria-hidden="true" />
                <span className="reminder__text">
                  <span className="reminder__title">{k.label}</span>
                  <span className="reminder__body">
                    {k.hint} · {k.reference}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </Card>

      {active && (
        <>
          {todayPlanned && (
            <Card className="jeune-today">
              <p className="jeune-hijri__date">Jeûne prévu aujourd’hui : {describeReasons(todayPlanned.reasons)}</p>
              <p className="muted">
                {todayPlanned.done ? 'Noté, qu’Allah l’accepte.' : 'Pas encore noté.'}{' '}
                <Link to="/jeune">{todayPlanned.done ? 'Voir' : 'Le noter'}</Link>
              </p>
            </Card>
          )}

          <Card title="Mon suivi">
            <div className="jeune-plan-stats">
              <div>
                <span className="jeune-plan-stats__value">
                  {month.done}/{month.planned}
                </span>
                <span className="muted">{hijri ? `${HIJRI_MONTHS[hijri.month - 1]} ${hijri.year}` : 'Ce mois-ci'}</span>
              </div>
              <div>
                <span className="jeune-plan-stats__value">{pct(total.done, total.planned)} %</span>
                <span className="muted">
                  {total.done}/{total.planned} sur {HISTORY_DAYS} jours
                </span>
              </div>
              <div>
                <span className="jeune-plan-stats__value">{total.streak}</span>
                <span className="muted">d’affilée</span>
              </div>
            </div>
            <ProgressBar value={total.planned ? total.done / total.planned : 0} label="Jeûnes prévus faits" />
            {total.planned === 0 && <p className="muted">Aucun jeûne prévu n’est encore passé.</p>}
          </Card>

          {shawwal && (
            <Card title={`Six jours de Shawwāl ${shawwal.year}`}>
              <div className="jeune-debt">
                <span className="jeune-debt__count">
                  {Math.min(shawwalCount, SHAWWAL_GOAL)}/{SHAWWAL_GOAL}
                </span>
                <span>{shawwalCount >= SHAWWAL_GOAL ? 'Objectif atteint' : 'jours jeûnés'}</span>
              </div>
              <ProgressBar value={shawwalCount / SHAWWAL_GOAL} label="Six jours de Shawwāl" />
              <p className="muted">Les jeûnes surérogatoires notés en Shawwāl, après l’ʿĪd, sont comptés.</p>
            </Card>
          )}

          {upcoming.length > 0 && (
            <Card title="Prochains jeûnes prévus">
              <ul className="jeune-periods">
                {upcoming.map((d) => {
                  const h = hijriOf(d.date, offset);
                  return (
                    <li key={d.date} className="jeune-period">
                      <span className="jeune-period__when">
                        <span>
                          {formatLong(d.date)}
                          {h ? ` · ${formatHijri(h)}` : ''}
                        </span>
                        <span>{when(today, d.date)}</span>
                      </span>
                      <strong>{describeReasons(d.reasons)}</strong>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}

          {recent.length > 0 && (
            <Card title="Derniers jeûnes prévus">
              <ul className="jeune-periods">
                {recent.map((d) => (
                  <li key={d.date} className="jeune-period jeune-plan-row">
                    <span className={`jeune-plan-mark ${d.done ? 'is-done' : ''}`} aria-hidden="true">
                      {d.done ? '✓' : '–'}
                    </span>
                    <span className="jeune-plan-row__text">
                      <strong>{formatLong(d.date)}</strong>
                      <span className="muted">
                        {describeReasons(d.reasons)} · {d.done ? 'jeûné' : 'non noté'}
                      </span>
                    </span>
                    {!d.done && (
                      <Link to={d.date === today ? '/jeune' : `/jeune?date=${d.date}`} className="jeune-plan-row__link">
                        Noter
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <FastingRemindersCard />
        </>
      )}

      {periods.length > 0 && (
        <Card title="Dans les prochains mois">
          <ul className="jeune-periods">
            {periods.map((p) => (
              <li key={`${p.reason.label}-${p.from}`} className="jeune-period">
                <span className="jeune-period__when">
                  <span>{p.from === p.to ? formatShort(p.from) : `${formatShort(p.from)} → ${formatShort(p.to)}`}</span>
                  <span>{p.from === p.to ? hijriLabel(p.from) : `${hijriLabel(p.from)} → ${hijriLabel(p.to)}`}</span>
                </span>
                <strong>{p.reason.label}</strong>
                <span className="jeune-ref">
                  {STATUS_LABEL[p.status]} · {p.reason.reference}
                </span>
              </li>
            ))}
          </ul>
          <p className="muted">
            Le mois en grille et le réglage du décalage sont dans l’application <Link to="/calendrier">Calendrier</Link>.
          </p>
        </Card>
      )}
    </>
  );
}
