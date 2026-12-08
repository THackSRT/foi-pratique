import { useState } from 'react';
import type { WeeklyReview } from '../../../domain/types';
import { Card } from '../../../shared/ui';

interface Props {
  review: WeeklyReview;
  onSave(fields: Pick<WeeklyReview, 'stable' | 'fragile' | 'repair'>): Promise<void>;
}

/**
 * Bilan du dimanche : ne rien ajouter tant que l'habitude fragile n'est pas stable.
 * Le parent change la `key` quand un autre bilan est chargé, ce qui réinitialise le formulaire.
 */
export function WeeklyReviewForm({ review, onSave }: Props) {
  const [fields, setFields] = useState({ stable: review.stable, fragile: review.fragile, repair: review.repair });
  const [saved, setSaved] = useState(false);

  const update = (key: keyof typeof fields) => (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSaved(false);
    setFields((f) => ({ ...f, [key]: e.target.value }));
  };

  return (
    <Card title="Bilan de la semaine">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await onSave(fields);
          setSaved(true);
        }}
      >
        <label className="field">
          <span className="field__label">La pratique la plus stable</span>
          <textarea className="field__input" value={fields.stable} onChange={update('stable')} />
        </label>
        <label className="field">
          <span className="field__label">La pratique la plus fragile</span>
          <textarea className="field__input" value={fields.fragile} onChange={update('fragile')} />
        </label>
        <label className="field">
          <span className="field__label">La faute à réparer, et comment</span>
          <textarea className="field__input" value={fields.repair} onChange={update('repair')} />
        </label>
        <button className="button" type="submit">
          Enregistrer le bilan
        </button>
        {saved && (
          <span className="saved-hint" role="status">
            Bilan enregistré
          </span>
        )}
      </form>
    </Card>
  );
}
