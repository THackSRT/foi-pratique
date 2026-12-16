import { duaCount, isDuaDone, type CustomDua } from '../../domain/customDua';

interface Props {
  dua: CustomDua;
  value: unknown;
  onChange(count: number): void;
  onDelete(): void;
}

/** Une invocation personnelle du jour : case à cocher, ou compteur si elle se répète. */
export function DuaItem({ dua, value, onChange, onDelete }: Props) {
  const count = duaCount(value, dua);
  const done = isDuaDone(value, dua);

  const confirmDelete = () => {
    if (window.confirm(`Supprimer « ${dua.title} » ? Son historique n’apparaîtra plus.`)) onDelete();
  };

  return (
    <li className={`dua-item ${done ? 'is-done' : ''}`}>
      <div className="dua-item__head">
        {dua.target === 1 ? (
          <label className="practice__check">
            <input type="checkbox" checked={done} onChange={(e) => onChange(e.target.checked ? 1 : 0)} />
            <span className="practice__box" aria-hidden="true" />
            <span className="practice__label">{dua.title}</span>
          </label>
        ) : (
          <span className="practice__label">{dua.title}</span>
        )}
        <button type="button" className="dua-item__delete" aria-label={`Supprimer ${dua.title}`} onClick={confirmDelete}>
          ✕
        </button>
      </div>

      {dua.arabic && (
        <p className="dua-item__arabic" lang="ar" dir="rtl">
          {dua.arabic}
        </p>
      )}
      {dua.note && <p className="muted dua-item__note">{dua.note}</p>}

      {dua.target > 1 && (
        <div className="dua-counter" role="group" aria-label={`Compteur : ${dua.title}`}>
          <button type="button" className="dua-counter__btn" aria-label="Retirer une répétition" disabled={count === 0} onClick={() => onChange(count - 1)}>
            −
          </button>
          <span className="dua-counter__value" aria-live="polite">
            {count} / {dua.target}
          </span>
          <button type="button" className="dua-counter__btn dua-counter__btn--add" aria-label="Ajouter une répétition" disabled={done} onClick={() => onChange(count + 1)}>
            +
          </button>
        </div>
      )}
    </li>
  );
}
