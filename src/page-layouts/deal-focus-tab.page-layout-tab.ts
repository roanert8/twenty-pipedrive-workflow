import {
  definePageLayoutTab,
  PageLayoutTabLayoutMode,
  STANDARD_OBJECT,
  STANDARD_PAGE_LAYOUT,
} from 'twenty-sdk/define';

import {
  DEAL_FOCUS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  FOCUS_TAB_UNIVERSAL_IDENTIFIER,
  FOCUS_WIDGET_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default definePageLayoutTab({
  universalIdentifier: FOCUS_TAB_UNIVERSAL_IDENTIFIER,
  pageLayoutUniversalIdentifier: STANDARD_PAGE_LAYOUT.opportunityRecordPage.universalIdentifier,
  title: 'Focus',
  position: 15,
  icon: 'IconTarget',
  layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
  widgets: [
    {
      universalIdentifier: FOCUS_WIDGET_UNIVERSAL_IDENTIFIER,
      title: 'Tijdlijn',
      type: 'FRONT_COMPONENT',
      objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
      configuration: {
        configurationType: 'FRONT_COMPONENT',
        frontComponentUniversalIdentifier: DEAL_FOCUS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
      },
    },
  ],
});
