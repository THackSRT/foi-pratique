import { Link } from 'react-router-dom';
import { PageHeader } from '../shared/ui';

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page introuvable" subtitle="Cette page n’existe pas." />
      <Link to="/">Revenir aux applications</Link>
    </>
  );
}
