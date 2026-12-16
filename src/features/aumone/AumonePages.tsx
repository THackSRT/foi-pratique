import { useMemo, useState } from 'react';
import { AMOUNT_KEY, parseAmount, sadaqaByMonth, sadaqaKey, SADAQA_KINDS, sadaqaOf } from '../../domain/sadaqa';
import { addDays, todayKey } from '../../shared/lib/date';
import { Card, PageHeader } from '../../shared/ui';
import { useDayLogs } from '../tracking/hooks/useDayLogs';
import { TrackPractices } from '../tracks/components/TrackPractices';
import { useTrackDay } from '../tracks/hooks/useTrackDay';
import { TrackDayLayout } from '../tracks/TrackDayLayout';
import './aumone.css';

const money = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
const monthLabel = (m: string) =>
  new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date(`${m}-01T12:00:00`));

/** Aumônes du jour : formes données et montant facultatif. */
export function AumoneDayPage() {
  const day = useTrackDay('aumone');
  const { kinds, amount } = sadaqaOf(day.log.values);
  // Le champ garde ce que la personne tape ; la valeur enregistrée est le montant lu.
  const [draft, setDraft] = useState<{ date: string; text: string } | null>(null);
  const amountText = draft?.date === day.date ? draft.text : amount ? String(amount).replace('.', ',') : '';

  const toggle = (kind: string, on: boolean) =>
    // Une aumône notée coche aussi la pratique « Aumône » de la feuille de route.
    day.setValues(on ? { [sadaqaKey(kind)]: true, sadaqa: true } : { [sadaqaKey(kind)]: false });

  const saveAmount = (text: string) => {
    setDraft({ date: day.date, text });
    const n = parseAmount(text);
    day.setValues(n > 0 ? { [AMOUNT_KEY]: n, sadaqa: true } : { [AMOUNT_KEY]: 0 });
  };

  return (
    <TrackDayLayout
      track="aumone"
      day={day}
      subtitle="« L’aumône ne diminue en rien la richesse. » (Muslim 2588)"
    >
      <Card title="Ce que j’ai donné">
        <ul className="practice-list">
          {SADAQA_KINDS.map((k) => (
            <li key={k.id} className="practice">
              <label className="practice__check">
                <input type="checkbox" checked={kinds.includes(k.id)} onChange={(e) => toggle(k.id, e.target.checked)} />
                <span className="practice__box" aria-hidden="true" />
                <span className="practice__text">
                  <span className="practice__label">{k.label}</span>
                  <span className="practice__ref">{k.reference}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <label className="field aumone-amount">
          <span className="field__label">Montant donné (facultatif, dans ta monnaie)</span>
          <input
            className="field__input"
            inputMode="decimal"
            value={amountText}
            onChange={(e) => saveAmount(e.target.value)}
            placeholder="0"
          />
        </label>
        <p className="muted">
          Le montant reste privé. « Que ta main gauche ignore ce que donne ta main droite. » (Bukhārī 1423)
        </p>
      </Card>

      <TrackPractices track="aumone" phase={day.phase} date={day.date} log={day.log} onChange={day.setPractice} />
    </TrackDayLayout>
  );
}

const HISTORY_DAYS = 366;

/** Historique des aumônes, mois par mois, sur un an. */
export function AumoneHistoryPage() {
  const today = todayKey();
  const from = addDays(today, -(HISTORY_DAYS - 1));
  const { logs, loading } = useDayLogs(from, today);
  const months = useMemo(() => sadaqaByMonth(logs.values()), [logs]);
  const label = (id: string) => SADAQA_KINDS.find((k) => k.id === id)?.label ?? id;

  return (
    <>
      <PageHeader eyebrow="Aumône" title="Historique" subtitle="Tes aumônes des douze derniers mois." />
      {!loading && months.length === 0 && (
        <Card>
          <p className="muted">Aucune aumône notée pour l’instant.</p>
        </Card>
      )}
      {months.map((m) => (
        <Card key={m.month} title={monthLabel(m.month)}>
          <p>
            <strong>{m.days}</strong> jour{m.days > 1 ? 's' : ''} avec une aumône
            {m.amount > 0 && (
              <>
                {' '}
                · <strong>{money.format(m.amount)}</strong> donnés
              </>
            )}
          </p>
          <ul className="aumone-kinds">
            {Object.entries(m.byKind).map(([k, n]) => (
              <li key={k}>
                {label(k)} <span className="muted">× {n}</span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </>
  );
}
