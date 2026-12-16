import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { INVOCATIONS } from '../../content/invocations';
import {
  DEFAULT_LOOKBACK_DAYS,
  debtSummary,
  FAST_TYPES,
  fastOf,
  fastPatch,
  isFasting,
  correctedDebt,
  type FastType,
} from '../../domain/fasting';
import {
  FASTING_SUNNAS,
  fastingDay,
  fastingPeriods,
  formatHijri,
  hijriOf,
  hijriSupported,
  RAMADAN,
  type FastDay,
  type FastStatus,
} from '../../domain/hijri';
import { computeTimes } from '../../domain/prayerTimes';
import { addDays, dateRange, fromDateKey, todayKey, weekday } from '../../shared/lib/date';
import { Card, PageHeader } from '../../shared/ui';
import { DhikrCard } from '../adhkar/components/DhikrCard';
import { usePrayerSettings } from '../prayers/hooks/usePrayerSettings';
import { useDayLogs } from '../tracking/hooks/useDayLogs';
import { useTrackDay } from '../tracks/hooks/useTrackDay';
import { TrackDayLayout } from '../tracks/TrackDayLayout';
import { useHijriOffset } from '../hijri/hijriOffset';
import { describeReasons, plannedReasons } from '../../domain/fastingPlan';
import { useFastingDoc } from './fastingStores';
import '../adhkar/adhkar.css';
import './jeune.css';

const STATUS_LABEL: Record<FastStatus, string> = {
  ramadan: 'Ramaḍān',
  interdit: 'Jeûne interdit',
  recommande: 'Jeûne recommandé',
  ordinaire: 'Jour ordinaire',
};

const hour = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });
const shortDate = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const formatShort = (key: string) => shortDate.format(fromDateKey(key));

const IFTAR = INVOCATIONS.find((d) => d.id === 'iftar');

function StatusBadge({ status }: { status: FastStatus }) {
  return <span className={`jeune-status jeune-status--${status}`}>{STATUS_LABEL[status]}</span>;
}

function DayInfo({ info }: { info: FastDay }) {
  return (
    <>
      {info.reasons.length > 0 && (
        <ul className="jeune-reasons">
          {info.reasons.map((r) => (
            <li key={r.label}>
              <span>{r.label}</span>
              <span className="jeune-ref">{r.reference}</span>
            </li>
          ))}
        </ul>
      )}
      {info.warning && (
        <p className="jeune-warning">
          {info.warning.label} <span className="jeune-ref">{info.warning.reference}</span>
        </p>
      )}
    </>
  );
}

/** Choix proposés selon le jour : Ramaḍān ou non. Un choix déjà noté reste toujours visible. */
function choicesFor(status: FastStatus, current: FastType | null): FastType[] {
  const base: FastType[] = status === 'ramadan' ? ['ramadan', 'manque'] : ['surerogatoire', 'rattrapage'];
  return current && !base.includes(current) ? [...base, current] : base;
}

// ---------- Jour ----------

export function JeuneDayPage() {
  const day = useTrackDay('jeune');
  const { offset } = useHijriOffset();
  const { settings } = usePrayerSettings();
  const hijri = hijriOf(day.date, offset);
  const info = fastingDay(hijri, weekday(day.date));
  const type = fastOf(day.log.values);
  const forbidden = info.status === 'interdit';
  const { doc } = useFastingDoc();
  const planned = plannedReasons(day.date, doc.plan, offset);
  const times = useMemo(() => computeTimes(settings, fromDateKey(day.date)), [settings, day.date]);

  const choose = (next: FastType | null) => day.setValues(fastPatch(next, weekday(day.date)));

  return (
    <TrackDayLayout
      track="jeune"
      day={day}
      subtitle="« Le jeûne est à Moi et c’est Moi qui en donne la récompense. » (Bukhārī 1904 ; Muslim 1151)"
    >
      <Card>
        <div className="jeune-hijri">
          <p className="jeune-hijri__date">{hijri ? formatHijri(hijri) : 'Date hégirienne indisponible'}</p>
          <StatusBadge status={info.status} />
        </div>
        <DayInfo info={info} />
        {planned.length > 0 && (
          <p className="jeune-planned">
            Dans mes jeûnes : {describeReasons(planned)}
            {isFasting(type) ? ' ✓' : ''}
          </p>
        )}
        <p className="muted">
          Date calculée (Umm al-Qurā){offset !== 0 ? `, décalée de ${offset > 0 ? '+' : ''}${offset} j` : ''} :{' '}
          <Link to="/calendrier">régler selon ta communauté</Link>.
        </p>
      </Card>

      <Card title="Mon jeûne ce jour-là">
        {forbidden && !type && <p className="muted">Pas de jeûne ce jour-là : c’est un jour de fête.</p>}
        <ul className="jeune-choices" role="radiogroup" aria-label="Jeûne du jour">
          {choicesFor(info.status, type).map((id) => {
            const t = FAST_TYPES.find((x) => x.id === id)!;
            return (
              <li key={id}>
                <label className="jeune-choice">
                  <input
                    type="radio"
                    name="jeune-type"
                    checked={type === id}
                    disabled={forbidden && type !== id}
                    onChange={() => choose(id)}
                  />
                  <span className="jeune-choice__text">
                    <strong>{t.label}</strong>
                    <span className="muted">{t.hint}</span>
                  </span>
                </label>
              </li>
            );
          })}
          <li>
            <label className="jeune-choice">
              <input type="radio" name="jeune-type" checked={type === null} onChange={() => choose(null)} />
              <span className="jeune-choice__text">
                <strong>Pas de jeûne</strong>
              </span>
            </label>
          </li>
        </ul>
      </Card>

      {!forbidden && (
        <Card title="Suḥūr et ifṭār">
          {times ? (
            <>
              <dl className="jeune-times">
                <div>
                  <dt>Fin du suḥūr (Fajr)</dt>
                  <dd>{hour.format(times.fajr)}</dd>
                </div>
                <div>
                  <dt>Ifṭār (Maghrib)</dt>
                  <dd>{hour.format(times.maghrib)}</dd>
                </div>
              </dl>
              <p className="muted">Calculés pour ta position ; suis l’appel à la prière de ta mosquée s’il diffère.</p>
            </>
          ) : (
            <p className="muted">
              Indique ta position dans <Link to="/prieres/horaires">Prières › Horaires</Link> pour afficher l’heure du
              suḥūr et de l’ifṭār.
            </p>
          )}
          <ul className="jeune-reasons">
            {FASTING_SUNNAS.map((s) => (
              <li key={s.label}>
                <span>{s.label}</span>
                <span className="jeune-ref">{s.reference}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {IFTAR && (isFasting(type) || info.status === 'ramadan') && <DhikrCard dhikr={IFTAR} />}
    </TrackDayLayout>
  );
}

// ---------- À venir ----------

const CALENDAR_DAYS = 120;

/** Jours de jeûne notables des prochains mois. */
export function JeuneCalendarPage() {
  const { offset } = useHijriOffset();
  const today = todayKey();
  const hijri = hijriOf(today, offset);
  const periods = fastingPeriods(dateRange(today, addDays(today, CALENDAR_DAYS - 1)), offset, weekday);

  const hijriLabel = (key: string) => {
    const h = hijriOf(key, offset);
    return h ? formatHijri(h) : '';
  };

  return (
    <>
      <PageHeader eyebrow="Jeûne" title="Jours de jeûne à venir" subtitle={hijri ? `Aujourd’hui : ${formatHijri(hijri)}` : undefined} />

      {!hijriSupported() && (
        <Card>
          <p>Ce navigateur ne sait pas calculer le calendrier hégirien : mets-le à jour pour voir les jours de jeûne.</p>
        </Card>
      )}

      <Card title={`Les ${CALENDAR_DAYS} prochains jours`}>
        {periods.length === 0 ? (
          <p className="muted">Rien de particulier sur cette période.</p>
        ) : (
          <ul className="jeune-periods">
            {periods.map((p) => (
              <li key={`${p.reason.label}-${p.from}`} className="jeune-period">
                <span className="jeune-period__when">
                  <span>
                    {p.from === p.to ? formatShort(p.from) : `${formatShort(p.from)} → ${formatShort(p.to)}`}
                  </span>
                  <span>
                    {p.from === p.to ? hijriLabel(p.from) : `${hijriLabel(p.from)} → ${hijriLabel(p.to)}`}
                  </span>
                </span>
                <strong>{p.reason.label}</strong>
                <span className="jeune-ref">
                  {STATUS_LABEL[p.status]} · {p.reason.reference}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="muted">
          Chaque lundi et chaque jeudi, le jeûne est aussi recommandé (Muslim 1162 ; Tirmidhī 747). Le mois complet
          et le réglage du décalage sont dans l’application <Link to="/calendrier">Calendrier</Link>.
        </p>
      </Card>
    </>
  );
}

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
