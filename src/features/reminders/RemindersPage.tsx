import { PageHeader } from '../../shared/ui';
import { RemindersCard } from './components/RemindersCard';

export function RemindersPage() {
  return (
    <>
      <PageHeader eyebrow="Adhkār" title="Rappels" subtitle="Une notification au bon moment, qui ouvre directement le texte à dire." />
      <RemindersCard />
    </>
  );
}
