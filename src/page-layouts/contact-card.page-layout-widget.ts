import {
  definePageLayoutWidget,
  PageLayoutTabLayoutMode,
  STANDARD_OBJECT,
  STANDARD_PAGE_LAYOUT,
} from 'twenty-sdk/define';

import {
  CONTACT_CARD_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  CONTACT_CARD_WIDGET_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default definePageLayoutWidget({
  universalIdentifier: CONTACT_CARD_WIDGET_UNIVERSAL_IDENTIFIER,
  pageLayoutTabUniversalIdentifier:
    STANDARD_PAGE_LAYOUT.opportunityRecordPage.tabs.home.universalIdentifier,
  title: 'Bedrijf: adres en kanalen',
  type: 'FRONT_COMPONENT',
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  position: { layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST, index: 10 },
  configuration: {
    configurationType: 'FRONT_COMPONENT',
    frontComponentUniversalIdentifier: CONTACT_CARD_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  },
});
