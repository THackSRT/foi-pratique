import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { duaKey, isDuaDone, type CustomDua } from '../../domain/customDua';
import { todayKey } from '../../shared/lib/date';
import { Card, PageHeader } from '../../shared/ui';
import { DayNavigator } from '../tracking/components/DayNavigator';
import { useDayLog } from '../tracking/hooks/useDayLog';
import { customDuaStore } from './customDuaStore';
import { DuaForm } from './DuaForm';
import { DuaItem } from './DuaItem';
import './invocations.css';

/** Suivi des invocations personnelles : on les ajoute à la main, on les coche chaque jour. */
export function InvocationsPage() {
  const [date, setDate] = useState(todayKey());
  const duas = useSyncExternalStore(customDuaStore.subscribe, customDuaStore.get, customDuaStore.get);
  const { log, setValue } = useDayLog(date);
  const [adding, setAdding] = useState(false);

  const done = duas.filter((d) => isDuaDone(log.values[duaKey(d.id)], d)).length;

  const add = (dua: CustomDua) => {
    customDuaStore.set([...customDuaStore.get(), dua]);
    setAdding(false);
  };
  const remove = (id: string) => customDuaStore.set(customDuaStore.get().filter((d) => d.id !== id));

  return (
    <>
      <PageHeader
        eyebrow="Suivi"
        title="Mes invocations"
        subtitle="Ajoute tes propres invocations et coche-les chaque jour. Les formules authentiques sont dans l’application Dua."
      />

      <DayNavigator date={date} onChange={setDate} />

      <Card title={duas.length > 0 ? `${done} sur ${duas.length} aujourd’hui` : 'Mes invocations'}>
        {duas.length === 0 && !adding && (
          <p className="muted">
            Aucune invocation pour l’instant. Ajoute celle que tu veux suivre, avec ou sans texte arabe, une fois ou plusieurs fois par jour.
          </p>
        )}

        {duas.length > 0 && (
          <ul className="dua-list">
            {duas.map((d) => (
              <DuaItem
                key={d.id}
                dua={d}
                value={log.values[duaKey(d.id)]}
                onChange={(count) => setValue(duaKey(d.id), count)}
                onDelete={() => remove(d.id)}
              />
            ))}
          </ul>
        )}

        {adding ? (
          <DuaForm onAdd={add} onCancel={() => setAdding(false)} />
        ) : (
          <button type="button" className="button" onClick={() => setAdding(true)}>
            + Ajouter une invocation
          </button>
        )}
      </Card>

      <p className="muted dua-hint">
        Besoin d’une formule authentique ? <Link to="/dua">Ouvre l’application Dua</Link>, recopie le texte ici si tu veux la suivre.
      </p>
    </>
  );
}
