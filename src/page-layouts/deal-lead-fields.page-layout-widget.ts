import {
  definePageLayoutWidget,
  PageLayoutTabLayoutMode,
  STANDARD_OBJECT,
  STANDARD_PAGE_LAYOUT,
} from 'twenty-sdk/define';

import {
  DEAL_LEAD_FIELDS_WIDGET_UNIVERSAL_IDENTIFIER,
  DEAL_RECORD_PAGE_FIELDS_VIEW_UNIVERSAL_IDENTIFIER,
} from 'src/constants/deal-lead-identifiers';

// Linkerkolom van de deal: Persoon, Bedrijf en Metagegevens, net als op de lead.
// Het standaard veldenblok (fase, bedrag, uitkomst) blijft erboven staan.
export default definePageLayoutWidget({
  universalIdentifier: DEAL_LEAD_FIELDS_WIDGET_UNIVERSAL_IDENTIFIER,
  pageLayoutTabUniversalIdentifier:
    STANDARD_PAGE_LAYOUT.opportunityRecordPage.tabs.home.universalIdentifier,
  title: 'Lead-gegevens',
  type: 'FIELDS',
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  position: { layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST, index: 4 },
  configuration: {
    configurationType: 'FIELDS',
    viewUniversalIdentifier: DEAL_RECORD_PAGE_FIELDS_VIEW_UNIVERSAL_IDENTIFIER,
  },
});
