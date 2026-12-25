import { Link } from 'react-router-dom';
import { SHORT_SURAHS, versesOf } from '../../content/reading/surahText';
import { surahKey } from '../../domain/reading/progress';
import { riwayaOf } from '../../domain/reading/riwaya';
import { Card, PageHeader } from '../../shared/ui';
import { useReading } from './useReading';
import './reading.css';

export function SurahsPage() {
  const { state, riwaya } = useReading();
  const isRead = (id: number) => Boolean(state.surahs[surahKey(id, riwaya)]);
  const read = SHORT_SURAHS.filter((s) => isRead(s.id)).length;
  return (
    <>
      <PageHeader
        eyebrow="السور القصار"
        title="Sourates courtes"
        subtitle={`Lecture de ${riwayaOf(riwaya).name}. Al-Fātiḥa, puis de an-Nās à aḍ-Ḍuḥā. ${read} lue${read > 1 ? 's' : ''} sans aide sur ${SHORT_SURAHS.length}.`}
      />
      <Card>
        <ul className="reading-list">
          {SHORT_SURAHS.map((s) => (
            <li key={s.id}>
              <Link to={`/lire/sourates/${s.id}`} className={isRead(s.id) ? 'is-done' : ''}>
                <span>
                  {s.id}. {s.name}{' '}
                  <small className="muted">
                    {versesOf(s.id, riwaya).length} versets{isRead(s.id) ? ' · lue ✓' : ''}
                  </small>
                </span>
                <span className="reading-list__arabic" lang="ar" dir="rtl">
                  {s.arabic}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
