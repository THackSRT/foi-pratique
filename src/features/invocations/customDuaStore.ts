import { loadCustomDuas, type CustomDua } from '../../domain/customDua';
import { createLocalStore } from '../../shared/lib/localStore';

/** Invocations personnelles : gardées sur l'appareil et reprises par la sauvegarde. */
export const customDuaStore = createLocalStore<CustomDua[]>('foi-pratique:custom-dua', loadCustomDuas, { syncKey: 'custom-dua' });
