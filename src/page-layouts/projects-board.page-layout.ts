import {
  definePageLayout,
  PageLayoutTabLayoutMode,
  PageLayoutWidgetVerticalListHeightBehavior,
} from 'twenty-sdk/define';

import {
  PROJECTS_BOARD_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  PROJECTS_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  PROJECTS_TAB_UNIVERSAL_IDENTIFIER,
  PROJECTS_WIDGET_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default definePageLayout({
  universalIdentifier: PROJECTS_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  name: 'Projecten',
  type: 'STANDALONE_PAGE',
  tabs: [
    {
      universalIdentifier: PROJECTS_TAB_UNIVERSAL_IDENTIFIER,
      title: 'Projecten',
      position: 0,
      icon: 'IconBriefcase',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        {
          universalIdentifier: PROJECTS_WIDGET_UNIVERSAL_IDENTIFIER,
          title: ' ',
          type: 'FRONT_COMPONENT',
          heightBehavior: PageLayoutWidgetVerticalListHeightBehavior.TAB_VIEWPORT,
          configuration: {
            configurationType: 'FRONT_COMPONENT',
            frontComponentUniversalIdentifier: PROJECTS_BOARD_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
          },
        },
      ],
    },
  ],
});
