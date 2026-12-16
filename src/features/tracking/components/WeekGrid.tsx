import type { DayLog, Practice } from '../../../domain/types';
import { prayerScore } from '../../../domain/prayers';
import { valueRate } from '../../../domain/progress';
import { formatWeekdayShort, todayKey, weekday } from '../../../shared/lib/date';

interface Props {
  days: string[];
  practices: Practice[];
  logs: Map<string, DayLog>;
  /** Ligne « La prière et ses actes » (vue d'ensemble du parcours). */
  showPrayer?: boolean;
}

function cellState(practice: Practice, date: string, logs: Map<string, DayLog>): 'na' | 'future' | 'done' | 'partial' | 'missed' {
  if (practice.weekdays && !practice.weekdays.includes(weekday(date))) return 'na';
  if (date > todayKey()) return 'future';
  const rate = valueRate(practice, logs.get(date)?.values[practice.id]);
  if (rate >= 1) return 'done';
  if (rate > 0) return 'partial';
  return 'missed';
}

type CellState = ReturnType<typeof cellState>;

function rateState(rate: number): CellState {
  if (rate >= 1) return 'done';
  if (rate > 0) return 'partial';
  return 'missed';
}

const SYMBOL = { na: '', future: '', done: '✓', partial: '½', missed: '·' };

/** Tableau de la semaine : une ligne par pratique, une colonne par jour. */
export function WeekGrid({ days, practices, logs, showPrayer = true }: Props) {
  return (
    <div className="week-grid" role="table" aria-label="Suivi de la semaine">
      <div className="week-grid__row week-grid__head" role="row">
        <span role="columnheader" className="week-grid__label">
          Pratique
        </span>
        {days.map((d) => (
          <span role="columnheader" key={d} className="week-grid__day">
            {formatWeekdayShort(d)}
          </span>
        ))}
      </div>
      {showPrayer && (
      <div className="week-grid__row is-prayer" role="row">
        <span role="rowheader" className="week-grid__label">
          La prière et ses actes
        </span>
        {days.map((d) => {
          const score = prayerScore(logs.get(d)).score;
          const state = d > todayKey() ? 'future' : rateState(score);
          return (
            <span
              role="cell"
              key={d}
              className={`week-grid__cell is-${state}`}
              aria-label={`Prière et actes, ${d} : ${Math.round(score * 100)} %`}
              title={`${Math.round(score * 100)} %`}
            >
              {state === 'future' ? '' : state === 'done' ? '✓' : state === 'partial' ? `${Math.round(score * 100)}` : '·'}
            </span>
          );
        })}
      </div>
      )}
      {practices.map((p) => (
        <div className="week-grid__row" role="row" key={p.id}>
          <span role="rowheader" className="week-grid__label">
            {p.label}
          </span>
          {days.map((d) => {
            const state = cellState(p, d, logs);
            return (
              <span role="cell" key={d} className={`week-grid__cell is-${state}`} aria-label={`${p.label}, ${d} : ${state}`}>
                {SYMBOL[state]}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
