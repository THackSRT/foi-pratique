import type { ReactNode } from 'react';
import { getTrack } from '../../content/tracks';
import type { TrackId } from '../../domain/types';
import { formatLong } from '../../shared/lib/date';
import { PageHeader } from '../../shared/ui';
import { DayNavigator } from '../tracking/components/DayNavigator';
import { PhaseBanner } from './components/PhaseBanner';
import type { useTrackDay } from './hooks/useTrackDay';
import '../tracking/tracking.css';

interface Props {
  track: TrackId;
  day: ReturnType<typeof useTrackDay>;
  subtitle?: ReactNode;
  children: ReactNode;
}

/** Page « jour » commune aux applications de suivi : en-tête, lien avec le parcours, navigation entre les jours. */
export function TrackDayLayout({ track, day, subtitle, children }: Props) {
  return (
    <>
      <PageHeader eyebrow={getTrack(track).label} title={formatLong(day.date)} subtitle={subtitle} />
      <DayNavigator date={day.date} onChange={day.setDate} />
      <PhaseBanner phase={day.phase} done={day.progress.done} total={day.progress.total} />
      {children}
    </>
  );
}
