import { openSidePanelPage, SidePanelPages } from 'twenty-sdk/front-component';

import type { TimelineEntry } from 'src/types/deal-timeline';

// Openen in het zijpaneel, zodat de deal of lead op de achtergrond blijft staan.
export const openRecordInSidePanel = (record: NonNullable<TimelineEntry['record']>) =>
  openSidePanelPage({
    page: SidePanelPages.ViewRecord,
    recordId: record.objectRecordId,
    objectNameSingular: record.objectNameSingular,
  });
