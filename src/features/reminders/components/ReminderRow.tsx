import { describeDays, isValidTime, type Reminder } from '../../../domain/reminders';

interface Props {
  reminder: Reminder;
  onToggle(enabled: boolean): void;
  onTime(time: string): void;
  onDelete?(): void;
}

/** Un rappel : interrupteur, texte, jours et heure. */
export function ReminderRow({ reminder: r, onToggle, onTime, onDelete }: Props) {
  return (
    <li className="reminder">
      <label className="reminder__toggle">
        <input type="checkbox" role="switch" checked={r.enabled} onChange={(e) => onToggle(e.target.checked)} />
        <span className="reminder__switch" aria-hidden="true" />
        <span className="reminder__text">
          <span className="reminder__title">{r.title}</span>
          <span className="reminder__body">
            {r.weekdays && r.weekdays.length > 0 ? `${describeDays(r.weekdays)} · ` : ''}
            {r.body}
          </span>
        </span>
      </label>
      <input
        type="time"
        className="reminder__time"
        aria-label={`Heure : ${r.title}`}
        value={r.time}
        onChange={(e) => isValidTime(e.target.value) && onTime(e.target.value)}
      />
      {onDelete && (
        <button
          type="button"
          className="reminder__delete"
          aria-label={`Supprimer le rappel ${r.title}`}
          onClick={() => window.confirm(`Supprimer le rappel « ${r.title} » ?`) && onDelete()}
        >
          ✕
        </button>
      )}
    </li>
  );
}
