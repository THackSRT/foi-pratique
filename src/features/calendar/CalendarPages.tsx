import { useState } from 'react';
import { Link } from 'react-router-dom';
import { fastOf, FAST_TYPES, type FastingPlan } from '../../domain/fasting';
import { describeReasons, plannedReasons } from '../../domain/fastingPlan';
import {
  eventOf,
  eventsIn,
  fastingDay,
  formatHijri,
  gregorianOf,
  HIJRI_MONTHS,
  hijriMonthDates,
  hijriOf,
  hijriSupported,
  type FastStatus,
  type HijriDate,
} from '../../domain/hijri';
import { addDays, dateRange, daysBetween, fromDateKey, todayKey, weekday } from '../../shared/lib/date';
import { Card, PageHeader } from '../../shared/ui';
import { HijriOffsetField } from '../hijri/HijriOffsetField';
import { useHijriOffset } from '../hijri/hijriOffset';
import { useFastingDoc } from '../jeune/fastingStores';
import { useDayLogs } from '../tracking/hooks/useDayLogs';
import '../tracking/tracking.css';
import './calendar.css';

const WEEKDAY_HEAD = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const STATUS_LABEL: Record<FastStatus, string> = {
  ramadan: 'Ramaḍān',
  interdit: 'Jeûne interdit',
  recommande: 'Jeûne recommandé',
  ordinaire: 'Jour ordinaire',
};

const fullDate = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const dayMonth = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const monthYear = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric' });
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const formatFull = (key: string) => capital(fullDate.format(fromDateKey(key)));

/** « aujourd’hui », « demain », « dans 12 jours », « il y a 3 jours ». */
function relative(from: string, to: string): string {
  const n = daysBetween(from, to);
  if (n === 0) return 'aujourd’hui';
  if (n === 1) return 'demain';
  if (n === -1) return 'hier';
  return n > 0 ? `dans ${n} jours` : `il y a ${-n} jours`;
}

/** Couleur d'un jour : seules les raisons qui ne reviennent pas chaque semaine colorent la case. */
function colorOf(h: HijriDate | null, date: string): FastStatus {
  const info = fastingDay(h, weekday(date));
  if (info.status === 'recommande' && info.reasons.every((r) => r.weekly)) return 'ordinaire';
  return info.status;
}

function Unsupported() {
  return (
    <Card>
      <p>Ce navigateur ne sait pas calculer le calendrier hégirien : mets-le à jour pour l’utiliser.</p>
    </Card>
  );
}

// ---------- Mois ----------

export function CalendarMonthPage() {
  const { offset } = useHijriOffset();
  const today = todayKey();
  const [anchor, setAnchor] = useState(today);
  const [selected, setSelected] = useState<string | null>(today);
  const dates = hijriMonthDates(anchor, offset);
  const first = dates[0] ?? today;
  const last = dates[dates.length - 1] ?? today;
  const { logs } = useDayLogs(first, last);
  const { doc } = useFastingDoc();

  if (!hijriSupported() || dates.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Calendrier" title="Calendrier hégirien" />
        <Unsupported />
      </>
    );
  }

  const month = hijriOf(first, offset)!;
  const lead = (weekday(first) + 6) % 7; // lundi en premier
  const go = (to: string) => {
    setAnchor(to);
    setSelected(to === today ? today : null);
  };
  const span =
    monthYear.format(fromDateKey(first)) === monthYear.format(fromDateKey(last))
      ? monthYear.format(fromDateKey(first))
      : `${monthYear.format(fromDateKey(first))} – ${monthYear.format(fromDateKey(last))}`;

  return (
    <>
      <PageHeader eyebrow="Calendrier" title="Calendrier hégirien" subtitle={`Aujourd’hui : ${formatHijri(hijriOf(today, offset)!)}`} />

      <Card>
        <div className="cal-head">
          <button type="button" className="day-nav__btn" aria-label="Mois précédent" onClick={() => go(addDays(first, -1))}>
            ‹
          </button>
          <div className="cal-head__title">
            <strong>
              {HIJRI_MONTHS[month.month - 1]} {month.year}
            </strong>
            <span>
              {span} · {dates.length} jours
            </span>
            {!dates.includes(today) && (
              <button type="button" className="cal-today" onClick={() => go(today)}>
                Revenir à aujourd’hui
              </button>
            )}
          </div>
          <button type="button" className="day-nav__btn" aria-label="Mois suivant" onClick={() => go(addDays(last, 1))}>
            ›
          </button>
        </div>

        <ol className="cal-grid" aria-label={`${HIJRI_MONTHS[month.month - 1]} ${month.year}`}>
          {WEEKDAY_HEAD.map((d, i) => (
            <li key={`h${i}`} className="cal-grid__weekday" aria-hidden="true">
              {d}
            </li>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <li key={`b${i}`} aria-hidden="true" />
          ))}
          {dates.map((date) => {
            const h = hijriOf(date, offset);
            const g = fromDateKey(date);
            const event = eventOf(h);
            const fast = logs.get(date) ? fastOf(logs.get(date)!.values) : null;
            const fasted = fast !== null && fast !== 'manque';
            const planned = plannedReasons(date, doc.plan, offset).length > 0;
            const classes = [
              'cal-day',
              `cal-day--${colorOf(h, date)}`,
              date === today ? 'is-today' : '',
              date === selected ? 'is-selected' : '',
              planned ? 'is-planned' : '',
            ].join(' ');
            return (
              <li key={date}>
                <button
                  type="button"
                  className={classes}
                  aria-pressed={date === selected}
                  aria-label={`${h ? formatHijri(h) : ''}, ${formatFull(date)}${event ? `, ${event.label}` : ''}${planned ? ', jeûne prévu' : ''}${fasted ? ', jeûné' : ''}`}
                  onClick={() => setSelected(date)}
                >
                  <span className="cal-day__hijri">{h?.day}</span>
                  <span className="cal-day__greg">
                    {g.getDate() === 1 || date === first ? dayMonth.format(g) : g.getDate()}
                  </span>
                  {event && <span className="cal-day__event" />}
                  {fasted && <span className="cal-day__fast">✓</span>}
                </button>
              </li>
            );
          })}
        </ol>

        <ul className="cal-legend">
          <li>
            <span className="cal-swatch cal-swatch--recommande" /> Jeûne recommandé
          </li>
          <li>
            <span className="cal-swatch cal-swatch--ramadan" /> Ramaḍān
          </li>
          <li>
            <span className="cal-swatch cal-swatch--interdit" /> Jeûne interdit
          </li>
          <li>
            <span className="cal-swatch cal-swatch--event" /> Événement
          </li>
          <li>
            <span className="cal-swatch cal-swatch--planned" /> Jeûne prévu
          </li>
          <li>✓ Jeûne noté</li>
        </ul>
      </Card>

      {selected && (
        <DayDetail
          date={selected}
          offset={offset}
          today={today}
          plan={doc.plan}
          fast={logs.get(selected) ? fastOf(logs.get(selected)!.values) : null}
        />
      )}

      <Card title="Selon ta communauté">
        <p className="muted">
          Les dates sont calculées (calendrier Umm al-Qurā de La Mecque). Le mois commence avec l’observation du croissant,
          qui peut avoir un jour d’écart dans ton pays : décale le calendrier pour suivre ta mosquée. Le réglage vaut pour
          toutes les applications.
        </p>
        <HijriOffsetField />
      </Card>
    </>
  );
}

interface DayDetailProps {
  date: string;
  offset: number;
  today: string;
  plan: FastingPlan;
  fast: ReturnType<typeof fastOf>;
}

function DayDetail({ date, offset, today, plan, fast }: DayDetailProps) {
  const h = hijriOf(date, offset);
  const planned = plannedReasons(date, plan, offset);
  const event = eventOf(h);
  const info = fastingDay(h, weekday(date));
  const fastLabel = FAST_TYPES.find((t) => t.id === fast)?.label;

  return (
    <Card title={`${formatFull(date)} · ${relative(today, date)}`}>
      {h && <p className="cal-detail__hijri">{formatHijri(h)}</p>}
      <ul className="cal-list">
        {event && (
          <li className="cal-item">
            <strong>{event.label}</strong>
            <span>{event.description}</span>
            {event.reference && <span className="cal-ref">{event.reference}</span>}
          </li>
        )}
        {planned.length > 0 && (
          <li className="cal-item">
            <strong>Dans mes jeûnes : {describeReasons(planned)}</strong>
          </li>
        )}
        <li className="cal-item">
          <strong>{STATUS_LABEL[info.status]}</strong>
          {info.reasons.map((r) => (
            <span key={r.label}>
              {r.label} <span className="cal-ref">· {r.reference}</span>
            </span>
          ))}
          {info.warning && (
            <span>
              {info.warning.label} <span className="cal-ref">· {info.warning.reference}</span>
            </span>
          )}
        </li>
      </ul>
      {date <= today && (
        <div className="cal-actions">
          <span className="muted">{fastLabel ? `Noté : ${fastLabel}.` : 'Aucun jeûne noté.'}</span>
          <Link to={date === today ? '/jeune' : `/jeune?date=${date}`} className="button button--ghost">
            {fastLabel ? 'Modifier' : 'Noter mon jeûne'}
          </Link>
        </div>
      )}
    </Card>
  );
}

// ---------- Événements ----------

const EVENT_DAYS = 385;

export function CalendarEventsPage() {
  const { offset } = useHijriOffset();
  const today = todayKey();
  const now = hijriOf(today, offset);

  if (!hijriSupported() || !now) {
    return (
      <>
        <PageHeader eyebrow="Calendrier" title="Événements de l’année" />
        <Unsupported />
      </>
    );
  }

  const upcoming = eventsIn(dateRange(today, addDays(today, EVENT_DAYS - 1)), offset);
  const months = HIJRI_MONTHS.map((name, i) => {
    const start = gregorianOf({ year: now.year, month: i + 1, day: 1 }, offset, today);
    const length = start ? hijriMonthDates(start, offset).length : 0;
    return { name, month: i + 1, start, length };
  });

  return (
    <>
      <PageHeader eyebrow="Calendrier" title="Événements de l’année" subtitle={`Aujourd’hui : ${formatHijri(now)}`} />

      <Card title="Les douze prochains mois">
        <ul className="cal-list">
          {upcoming.map(({ event, date, hijri }) => (
            <li key={`${event.id}-${date}`} className="cal-item">
              <span className="cal-item__when">
                <span>
                  {formatFull(date)} · {formatHijri(hijri)}
                </span>
                <span className="cal-item__in">{relative(today, date)}</span>
              </span>
              <strong>{event.label}</strong>
              <span>{event.description}</span>
              {event.reference && <span className="cal-ref">{event.reference}</span>}
            </li>
          ))}
        </ul>
        <p className="muted">
          Seules les dates établies par le Coran et la Sunna authentique sont listées. Les jours de jeûne recommandés
          (jours blancs, lundi, jeudi…) sont dans l’application <Link to="/jeune/calendrier">Jeûne</Link>.
        </p>
      </Card>

      <Card title={`Les mois de l’année ${now.year}`}>
        <table className="cal-months">
          <thead>
            <tr>
              <th scope="col">Mois</th>
              <th scope="col">Début</th>
              <th scope="col">Jours</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.month} className={m.month === now.month ? 'is-current' : ''}>
                <td>
                  {m.month}. {m.name}
                </td>
                <td>{m.start ? capital(dayMonth.format(fromDateKey(m.start))) + ' ' + fromDateKey(m.start).getFullYear() : '—'}</td>
                <td>{m.length || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted">Dates calculées : le début réel de chaque mois dépend de l’observation du croissant.</p>
      </Card>
    </>
  );
}

// ---------- Convertir ----------

const MIN_YEAR = 1300;
const MAX_YEAR = 1600;

export function CalendarConvertPage() {
  const { offset } = useHijriOffset();
  const today = todayKey();
  const now = hijriOf(today, offset);
  const [civil, setCivil] = useState(today);
  const [hijri, setHijri] = useState<HijriDate>(now ?? { day: 1, month: 1, year: 1448 });

  if (!hijriSupported() || !now) {
    return (
      <>
        <PageHeader eyebrow="Calendrier" title="Convertir une date" />
        <Unsupported />
      </>
    );
  }

  const validCivil = /^\d{4}-\d{2}-\d{2}$/.test(civil);
  const fromCivil = validCivil ? hijriOf(civil, offset) : null;
  const yearOk = hijri.year >= MIN_YEAR && hijri.year <= MAX_YEAR;
  const toCivil = yearOk ? gregorianOf(hijri, offset, today) : null;
  const civilEvent = eventOf(fromCivil);
  const hijriEvent = eventOf(hijri);

  return (
    <>
      <PageHeader eyebrow="Calendrier" title="Convertir une date" subtitle={`Aujourd’hui : ${formatHijri(now)}`} />

      <Card title="Grégorien → hégirien">
        <label className="field">
          <span className="field__label">Date grégorienne</span>
          <input className="field__input" type="date" value={civil} onChange={(e) => setCivil(e.target.value)} />
        </label>
        {fromCivil && (
          <p className="cal-result">
            <strong>{formatHijri(fromCivil)}</strong>
            {formatFull(civil)} · {relative(today, civil)}
            {civilEvent && <> · {civilEvent.label}</>}
          </p>
        )}
      </Card>

      <Card title="Hégirien → grégorien">
        <div className="cal-convert">
          <label className="field">
            <span className="field__label">Jour</span>
            <select
              className="field__input"
              value={hijri.day}
              onChange={(e) => setHijri({ ...hijri, day: Number(e.target.value) })}
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field__label">Mois</span>
            <select
              className="field__input"
              value={hijri.month}
              onChange={(e) => setHijri({ ...hijri, month: Number(e.target.value) })}
            >
              {HIJRI_MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="field__label">Année</span>
            <input
              className="field__input"
              inputMode="numeric"
              value={hijri.year}
              onChange={(e) => setHijri({ ...hijri, year: Number(e.target.value.replace(/\D/g, '').slice(0, 4)) || 0 })}
            />
          </label>
        </div>
        {!yearOk ? (
          <p className="muted">
            Année entre {MIN_YEAR} et {MAX_YEAR}.
          </p>
        ) : toCivil ? (
          <p className="cal-result">
            <strong>{formatFull(toCivil)}</strong>
            {relative(today, toCivil)}
            {hijriEvent && <> · {hijriEvent.label}</>}
          </p>
        ) : (
          <p className="muted">
            {hijri.day === 30 ? `Ce mois de ${HIJRI_MONTHS[hijri.month - 1]} n’a que 29 jours.` : 'Date introuvable.'}
          </p>
        )}
      </Card>
    </>
  );
}
