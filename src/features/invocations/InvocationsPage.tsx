import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { duaKey, isDuaDone, type CustomDua } from '../../domain/customDua';
import { Card } from '../../shared/ui';
import { TrackPractices } from '../tracks/components/TrackPractices';
import { useTrackDay } from '../tracks/hooks/useTrackDay';
import { TrackDayLayout } from '../tracks/TrackDayLayout';
import { customDuaStore } from './customDuaStore';
import { DuaForm } from './DuaForm';
import { DuaItem } from './DuaItem';
import './invocations.css';

/**
 * Suivi des invocations : adhkār de la feuille de route et invocations
 * personnelles ajoutées à la main.
 */
export function InvocationsPage() {
  const day = useTrackDay('invocations');
  const duas = useSyncExternalStore(customDuaStore.subscribe, customDuaStore.get, customDuaStore.get);
  const [adding, setAdding] = useState(false);

  const done = duas.filter((d) => isDuaDone(day.log.values[duaKey(d.id)], d)).length;

  const add = (dua: CustomDua) => {
    customDuaStore.set([...customDuaStore.get(), dua]);
    setAdding(false);
  };
  const remove = (id: string) => customDuaStore.set(customDuaStore.get().filter((d) => d.id !== id));

  return (
    <TrackDayLayout
      track="invocations"
      day={day}
      subtitle={
        <>
          Les textes sont dans l’onglet <Link to="/dua/matin-soir">Formules</Link>. Les formules après la prière se cochent dans <Link to="/prieres">Prières</Link>.
        </>
      }
    >
      <TrackPractices track="invocations" phase={day.phase} date={day.date} log={day.log} onChange={day.setPractice} />

      <Card title={duas.length > 0 ? `Mes invocations · ${done} sur ${duas.length}` : 'Mes invocations'}>
        {duas.length === 0 && !adding && (
          <p className="muted">
            Ajoute tes propres invocations, avec ou sans texte arabe, à dire une fois ou plusieurs fois par jour.
          </p>
        )}

        {duas.length > 0 && (
          <ul className="dua-list">
            {duas.map((d) => (
              <DuaItem
                key={d.id}
                dua={d}
                value={day.log.values[duaKey(d.id)]}
                onChange={(count) => day.setPractice(duaKey(d.id), count)}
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
    </TrackDayLayout>
  );
}
