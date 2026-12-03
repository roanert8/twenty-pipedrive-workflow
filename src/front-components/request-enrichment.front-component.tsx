import { defineFrontComponent } from 'twenty-sdk/define';
import {
  Command,
  enqueueSnackbar,
  useSelectedRecordIds,
  useSelectedRecordsFilter,
} from 'twenty-sdk/front-component';

import { LEAD_ENRICH_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/lead-identifiers';
import { enrichmentNotice } from 'src/front-components/utils/enrichment-notice.util';
import {
  leadIdsFromFilter,
  loadLeadsByIds,
} from 'src/front-components/utils/load-selected-leads.util';
import {
  requestLeadEnrichment,
  type EnrichableLead,
} from 'src/front-components/utils/request-lead-enrichment.util';

const RequestEnrichment = () => {
  const selectedIds = useSelectedRecordIds();
  const selectionFilter = useSelectedRecordsFilter();

  const execute = async () => {
    try {
      const ids =
        selectedIds.length > 0
          ? selectedIds
          : selectionFilter
            ? await leadIdsFromFilter(selectionFilter)
            : [];
      const leads = await loadLeadsByIds<EnrichableLead>(ids);
      // Alleen starten; de voortgang per lead staat in het venster rechtsonder.
      const counts = await requestLeadEnrichment(leads);
      await enqueueSnackbar({ ...enrichmentNotice(counts), duration: 5_000 });
    } catch {
      await enqueueSnackbar({
        message: 'Verrijken mislukt. Controleer de selectie en probeer het opnieuw.',
        variant: 'error',
        duration: 8_000,
      });
    }
  };

  return <Command execute={execute} />;
};

export default defineFrontComponent({
  universalIdentifier: LEAD_ENRICH_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'lead-verrijken',
  description: 'Vraagt verrijking aan voor geselecteerde leads.',
  isHeadless: true,
  component: RequestEnrichment,
});
