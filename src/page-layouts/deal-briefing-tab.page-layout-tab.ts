import {
  definePageLayoutTab,
  PageLayoutTabLayoutMode,
  STANDARD_OBJECT,
  STANDARD_PAGE_LAYOUT,
} from 'twenty-sdk/define';

import {
  DEAL_BRIEFING_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  DEAL_BRIEFING_TAB_UNIVERSAL_IDENTIFIER,
  DEAL_BRIEFING_WIDGET_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default definePageLayoutTab({
  universalIdentifier: DEAL_BRIEFING_TAB_UNIVERSAL_IDENTIFIER,
  pageLayoutUniversalIdentifier: STANDARD_PAGE_LAYOUT.opportunityRecordPage.universalIdentifier,
  title: 'Briefing',
  position: 16,
  icon: 'IconFileText',
  layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
  widgets: [
    {
      universalIdentifier: DEAL_BRIEFING_WIDGET_UNIVERSAL_IDENTIFIER,
      title: 'Briefing',
      type: 'FRONT_COMPONENT',
      objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
      configuration: {
        configurationType: 'FRONT_COMPONENT',
        frontComponentUniversalIdentifier: DEAL_BRIEFING_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
      },
    },
  ],
});
