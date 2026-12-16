import { Link } from 'react-router-dom';
import { getPhase } from '../../../content/phases';
import type { PhaseId } from '../../../domain/types';

interface Props {
  phase: PhaseId;
  done: number;
  total: number;
}

/** Lien avec le parcours : phase en cours et avancement du jour dans cette application. */
export function PhaseBanner({ phase, done, total }: Props) {
  const p = getPhase(phase);
  return (
    <Link to="/parcours/phases" className="phase-banner">
      <span className="phase-banner__phase">
        Phase {p.id} · {p.title}
      </span>
      <span className="phase-banner__count">
        {total === 0 ? 'Rien de prévu ici aujourd’hui' : `${done}/${total} fait${done > 1 ? 's' : ''} aujourd’hui`}
      </span>
    </Link>
  );
}
