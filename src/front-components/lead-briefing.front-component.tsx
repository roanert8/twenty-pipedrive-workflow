import { defineFrontComponent, PageLayoutType } from 'twenty-sdk/define';
import { useSelectedRecordIds } from 'twenty-sdk/front-component';

import {
  LEAD_BRIEFING_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/lead-identifiers';
import { BriefingTab } from 'src/front-components/components/briefing-tab';
import { loadLeadOverview } from 'src/front-components/utils/load-lead-overview.util';
import { briefingFacts } from 'src/utils/briefing-facts.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

const load = (leadId: string) => loadLeadOverview(leadId).then(({ notes }) => notes);

type LeadFacts = {
  naam: { firstName: string; lastName: string } | null;
  functie: string | null;
  bedrijfsnaam: string | null;
  plaats?: string | null;
  sector?: string | null;
  bedrijfsgrootte?: string | null;
  bedrijfsdomein: string | null;
  linkedin: { primaryLinkUrl: string | null } | null;
};

const loadFacts = async (leadId: string) => {
  const lead = await twentyRest().getOne<LeadFacts>(`leads/${leadId}`, { depth: 0 });
  return briefingFacts({
    naam: `${lead.naam?.firstName ?? ''} ${lead.naam?.lastName ?? ''}`.trim(),
    functie: lead.functie,
    bedrijf: lead.bedrijfsnaam,
    plaats: lead.plaats,
    sector: lead.sector,
    grootte: lead.bedrijfsgrootte,
    website: lead.bedrijfsdomein,
    linkedin: lead.linkedin?.primaryLinkUrl,
  });
};

const LeadBriefing = () => (
  <BriefingTab
    recordId={useSelectedRecordIds()[0]}
    load={load}
    loadFacts={loadFacts}
    emptyText="Nog geen briefing. Gebruik de knop Verrijken bovenaan om er een te laten maken."
  />
);

export default defineFrontComponent({
  universalIdentifier: LEAD_BRIEFING_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'lead-briefing',
  description: 'De briefing van de lead, opgemaakt per categorie.',
  component: LeadBriefing,
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [LEAD_OBJECT_UNIVERSAL_IDENTIFIER],
  },
});
