import { useState, type FormEvent } from 'react';
import {
  createCustomReminder,
  CUSTOM_TARGETS,
  MAX_CUSTOM_REMINDERS,
  WEEKDAYS,
} from '../../../domain/reminders';
import { Card } from '../../../shared/ui';
import { useReminders } from '../hooks/useReminders';
import { ReminderRow } from './ReminderRow';

/** Rappels personnels : un titre, une heure, des jours, la page à ouvrir. */
export function CustomRemindersCard({ onEnable }: { onEnable(): void }) {
  const { reminders, update, addCustom, removeCustom } = useReminders();
  const custom = reminders.filter((r) => r.app === 'perso');
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('12:00');
  const [days, setDays] = useState<number[]>([]);
  const [path, setPath] = useState(CUSTOM_TARGETS[0].path);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const r = createCustomReminder({ title, time, weekdays: days, path });
    if (r && addCustom(r)) {
      setAdding(false);
      setTitle('');
      setDays([]);
      onEnable();
    }
  };

  const toggleDay = (d: number) => setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));

  return (
    <Card title="Mes rappels">
      {custom.length === 0 && !adding && (
        <p className="muted">Ajoute tes propres rappels : lecture du Coran, invocation, jeûne du lundi et du jeudi…</p>
      )}
      {custom.length > 0 && (
        <ul className="reminders">
          {custom.map((r) => (
            <ReminderRow
              key={r.id}
              reminder={r}
              onToggle={(enabled) => {
                update(r.id, { enabled });
                if (enabled) onEnable();
              }}
              onTime={(t) => update(r.id, { time: t })}
              onDelete={() => removeCustom(r.id)}
            />
          ))}
        </ul>
      )}

      {adding ? (
        <form className="custom-reminder" onSubmit={submit}>
          <label className="field">
            <span className="field__label">Intitulé</span>
            <input
              className="field__input"
              value={title}
              maxLength={80}
              required
              autoFocus
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Par exemple : jeûne du lundi"
            />
          </label>
          <label className="field">
            <span className="field__label">Heure</span>
            <input className="field__input" type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
          <fieldset className="days">
            <legend className="field__label">Jours (aucun = tous les jours)</legend>
            {WEEKDAYS.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`days__day ${days.includes(d.id) ? 'is-on' : ''}`}
                aria-pressed={days.includes(d.id)}
                aria-label={d.label}
                onClick={() => toggleDay(d.id)}
              >
                {d.short}
              </button>
            ))}
          </fieldset>
          <label className="field">
            <span className="field__label">Page à ouvrir</span>
            <select className="field__input" value={path} onChange={(e) => setPath(e.target.value)}>
              {CUSTOM_TARGETS.map((t) => (
                <option key={t.path} value={t.path}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <div className="custom-reminder__actions">
            <button type="submit" className="button" disabled={!title.trim()}>
              Ajouter
            </button>
            <button type="button" className="button button--ghost" onClick={() => setAdding(false)}>
              Annuler
            </button>
          </div>
        </form>
      ) : (
        custom.length < MAX_CUSTOM_REMINDERS && (
          <button type="button" className="button" onClick={() => setAdding(true)}>
            + Ajouter un rappel
          </button>
        )
      )}
    </Card>
  );
}
