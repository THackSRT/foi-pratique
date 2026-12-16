import { addDays, formatLong, todayKey } from '../../../shared/lib/date';
import { HijriDate } from '../../hijri/HijriDate';

interface Props {
  date: string;
  onChange(date: string): void;
}

/** Navigation entre les jours ; on ne peut pas aller dans le futur. */
export function DayNavigator({ date, onChange }: Props) {
  const today = todayKey();
  return (
    <div className="day-nav">
      <button type="button" className="day-nav__btn" aria-label="Jour précédent" onClick={() => onChange(addDays(date, -1))}>
        ‹
      </button>
      <div className="day-nav__label">
        {date === today ? 'Aujourd’hui' : formatLong(date)}
        <HijriDate date={date} className="day-nav__hijri" />
        {date !== today && (
          <button type="button" className="day-nav__today" onClick={() => onChange(today)}>
            Revenir à aujourd’hui
          </button>
        )}
      </div>
      <button
        type="button"
        className="day-nav__btn"
        aria-label="Jour suivant"
        disabled={date >= today}
        onClick={() => onChange(addDays(date, 1))}
      >
        ›
      </button>
    </div>
  );
}
