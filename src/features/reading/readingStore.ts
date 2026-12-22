import { loadReading, type ReadingState } from '../../domain/reading/progress';
import { createLocalStore } from '../../shared/lib/localStore';

export const readingStore = createLocalStore<ReadingState>('foi-pratique:reading', loadReading, { syncKey: 'reading' });
