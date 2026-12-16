import { useState, type FormEvent } from 'react';
import { createCustomDua, MAX_TARGET, type CustomDua } from '../../domain/customDua';

interface Props {
  onAdd(dua: CustomDua): void;
  onCancel(): void;
}

/** Formulaire d'ajout d'une invocation personnelle. */
export function DuaForm({ onAdd, onCancel }: Props) {
  const [title, setTitle] = useState('');
  const [arabic, setArabic] = useState('');
  const [note, setNote] = useState('');
  const [target, setTarget] = useState('1');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const dua = createCustomDua({ title, arabic, note, target: Number(target) });
    if (dua) onAdd(dua);
  };

  return (
    <form className="dua-form" onSubmit={submit}>
      <label className="field">
        <span className="field__label">Nom de l’invocation</span>
        <input className="field__input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Par exemple : Invocation pour mes parents" required autoFocus />
      </label>
      <label className="field">
        <span className="field__label">Texte arabe (facultatif)</span>
        <textarea className="field__input dua-form__arabic" lang="ar" dir="rtl" value={arabic} onChange={(e) => setArabic(e.target.value)} />
      </label>
      <label className="field">
        <span className="field__label">Sens ou note (facultatif)</span>
        <textarea className="field__input" value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <label className="field">
        <span className="field__label">Répétitions par jour</span>
        <input className="field__input" type="number" inputMode="numeric" min={1} max={MAX_TARGET} value={target} onChange={(e) => setTarget(e.target.value)} />
      </label>
      <div className="dua-form__actions">
        <button type="submit" className="button" disabled={!title.trim()}>
          Ajouter
        </button>
        <button type="button" className="button button--ghost" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}
