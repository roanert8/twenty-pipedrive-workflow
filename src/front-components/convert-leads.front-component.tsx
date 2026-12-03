import { defineFrontComponent } from 'twenty-sdk/define';
import {
  Command,
  enqueueSnackbar,
  updateProgress,
  useSelectedRecordIds,
  useSelectedRecordsFilter,
} from 'twenty-sdk/front-component';

import { LEAD_CONVERT_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/lead-identifiers';
import {
  convertLeadToDeal,
  type ConvertOutcome,
  type Lead,
} from 'src/front-components/utils/convert-lead-to-deal.util';
import {
  leadIdsFromFilter,
  loadLeadsByIds,
} from 'src/front-components/utils/load-selected-leads.util';

const summarize = (counts: Record<ConvertOutcome | 'FAILED', number>): string => {
  const parts = [
    counts.CREATED > 0 ? `${counts.CREATED} omgezet` : null,
    counts.EXISTING_DEAL > 0 ? `${counts.EXISTING_DEAL} gekoppeld aan bestaande deal` : null,
    counts.DO_NOT_CONTACT > 0 ? `${counts.DO_NOT_CONTACT} overgeslagen (niet benaderen)` : null,
    counts.ALREADY_CONVERTED > 0 ? `${counts.ALREADY_CONVERTED} was al omgezet` : null,
    counts.FAILED > 0 ? `${counts.FAILED} mislukt` : null,
  ].filter(Boolean);
  return parts.join(', ') || 'Geen leads geselecteerd';
};

const ConvertLeads = () => {
  const selectedIds = useSelectedRecordIds();
  const selectionFilter = useSelectedRecordsFilter();

  const execute = async () => {
    const ids =
      selectedIds.length > 0 ? selectedIds : selectionFilter ? await leadIdsFromFilter(selectionFilter) : [];
    const leads = await loadLeadsByIds<Lead>(ids);
    const counts = { CREATED: 0, EXISTING_DEAL: 0, DO_NOT_CONTACT: 0, ALREADY_CONVERTED: 0, FAILED: 0 };
    // Eén voor één: twee leads van dezelfde persoon mogen geen twee deals geven.
    for (const [index, lead] of leads.entries()) {
      try {
        counts[await convertLeadToDeal(lead)] += 1;
      } catch {
        counts.FAILED += 1;
      }
      await updateProgress((index + 1) / leads.length);
    }
    await enqueueSnackbar({
      message: summarize(counts),
      variant: counts.FAILED > 0 ? 'error' : 'success',
      duration: 8_000,
    });
  };

  return <Command execute={execute} />;
};

export default defineFrontComponent({
  universalIdentifier: LEAD_CONVERT_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'lead-omzetten',
  description: 'Zet geselecteerde leads om naar een deal in Inbound.',
  isHeadless: true,
  component: ConvertLeads,
});
