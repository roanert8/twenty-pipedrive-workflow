import { defineFrontComponent } from 'twenty-sdk/define';
import {
  Command,
  enqueueSnackbar,
  useSelectedRecordIds,
  useSelectedRecordsFilter,
} from 'twenty-sdk/front-component';

import { DEAL_ENRICH_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';
import { dealEnrichmentNotice } from 'src/front-components/utils/deal-enrichment-notice.util';
import { dealIdsFromFilter } from 'src/front-components/utils/deal-ids-from-filter.util';
import { requestDealEnrichment } from 'src/front-components/utils/request-deal-enrichment.util';

const RequestDealEnrichment = () => {
  const selectedIds = useSelectedRecordIds();
  const selectionFilter = useSelectedRecordsFilter();

  const execute = async () => {
    try {
      const ids =
        selectedIds.length > 0
          ? selectedIds
          : selectionFilter
            ? await dealIdsFromFilter(selectionFilter)
            : [];
      // Alleen starten; de voortgang per lead staat in het venster rechtsonder.
      const counts = await requestDealEnrichment(ids);
      await enqueueSnackbar({ ...dealEnrichmentNotice(counts), duration: 5_000 });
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
  universalIdentifier: DEAL_ENRICH_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'deal-verrijken',
  description: 'Verrijkt de lead van de geselecteerde deals; maakt die lead zo nodig eerst aan.',
  isHeadless: true,
  component: RequestDealEnrichment,
});
