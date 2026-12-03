import { definePageLayoutTab, PageLayoutTabLayoutMode } from 'twenty-sdk/define';

import {
  PROJECT_OVERVIEW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  PROJECT_OVERVIEW_TAB_UNIVERSAL_IDENTIFIER,
  PROJECT_OVERVIEW_WIDGET_UNIVERSAL_IDENTIFIER,
  PROJECT_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default definePageLayoutTab({
  universalIdentifier: PROJECT_OVERVIEW_TAB_UNIVERSAL_IDENTIFIER,
  pageLayoutUniversalIdentifier: PROJECT_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  title: 'Overzicht',
  position: 15,
  icon: 'IconTarget',
  layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
  widgets: [
    {
      universalIdentifier: PROJECT_OVERVIEW_WIDGET_UNIVERSAL_IDENTIFIER,
      title: ' ',
      type: 'FRONT_COMPONENT',
      configuration: {
        configurationType: 'FRONT_COMPONENT',
        frontComponentUniversalIdentifier: PROJECT_OVERVIEW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
      },
    },
  ],
});
