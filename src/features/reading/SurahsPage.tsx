import { Link } from 'react-router-dom';
import { SHORT_SURAHS } from '../../content/reading/surahText';
import { Card, PageHeader } from '../../shared/ui';
import { useReading } from './useReading';
import './reading.css';

export function SurahsPage() {
  const { state } = useReading();
  const read = SHORT_SURAHS.filter((s) => state.surahs[s.id]).length;
  return (
    <>
      <PageHeader
        eyebrow="السور القصار"
        title="Sourates courtes"
        subtitle={`Al-Fātiḥa, puis de an-Nās à aḍ-Ḍuḥā. ${read} lue${read > 1 ? 's' : ''} sans aide sur ${SHORT_SURAHS.length}.`}
      />
      <Card>
        <ul className="reading-list">
          {SHORT_SURAHS.map((s) => (
            <li key={s.id}>
              <Link to={`/lire/sourates/${s.id}`} className={state.surahs[s.id] ? 'is-done' : ''}>
                <span>
                  {s.id}. {s.name}{' '}
                  <small className="muted">
                    {s.ayat} versets{state.surahs[s.id] ? ' · lue ✓' : ''}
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
