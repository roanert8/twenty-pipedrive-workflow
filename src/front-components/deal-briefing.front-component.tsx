import { defineFrontComponent, PageLayoutType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { useSelectedRecordIds } from 'twenty-sdk/front-component';

import { DEAL_BRIEFING_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { BriefingTab } from 'src/front-components/components/briefing-tab';
import { loadDealNotes } from 'src/front-components/utils/load-deal-notes.util';
import { briefingFacts } from 'src/utils/briefing-facts.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

type DealFacts = {
  contactNaam?: { firstName: string | null; lastName: string | null } | null;
  contactFunctie?: string | null;
  bedrijfsnaam?: string | null;
  plaats?: string | null;
  sector?: string | null;
  bedrijfsgrootte?: string | null;
  website?: { primaryLinkUrl: string | null } | null;
  contactLinkedin?: { primaryLinkUrl: string | null } | null;
  pointOfContact?: { name: { firstName: string; lastName: string }; jobTitle: string | null } | null;
  company?: { name: string | null } | null;
};

// Dealvelden (Lead-gegevens), met de gekoppelde persoon en het bedrijf als terugval.
const loadFacts = async (dealId: string) => {
  const deal = await twentyRest().getOne<DealFacts>(`opportunities/${dealId}`, { depth: 1 });
  const naam =
    `${deal.contactNaam?.firstName ?? ''} ${deal.contactNaam?.lastName ?? ''}`.trim() ||
    `${deal.pointOfContact?.name.firstName ?? ''} ${deal.pointOfContact?.name.lastName ?? ''}`.trim();
  return briefingFacts({
    naam,
    functie: deal.contactFunctie || deal.pointOfContact?.jobTitle,
    bedrijf: deal.bedrijfsnaam || deal.company?.name,
    plaats: deal.plaats,
    sector: deal.sector,
    grootte: deal.bedrijfsgrootte,
    website: deal.website?.primaryLinkUrl,
    linkedin: deal.contactLinkedin?.primaryLinkUrl,
  });
};

const load = (dealId: string) => loadDealNotes(twentyRest(), dealId);

const DealBriefing = () => (
  <BriefingTab
    recordId={useSelectedRecordIds()[0]}
    load={load}
    loadFacts={loadFacts}
    emptyText="Nog geen briefing. Die komt hier zodra een verrijkte lead aan deze deal is gekoppeld."
  />
);

export default defineFrontComponent({
  universalIdentifier: DEAL_BRIEFING_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  name: 'deal-briefing',
  description: 'De briefing van de omgezette lead, opgemaakt per categorie.',
  component: DealBriefing,
  widgetAvailability: {
    pageLayoutType: PageLayoutType.RECORD_PAGE,
    objectUniversalIdentifiers: [STANDARD_OBJECT.opportunity.universalIdentifier],
  },
});
