import {
  definePageLayout,
  PageLayoutTabLayoutMode,
  PageLayoutWidgetVerticalListHeightBehavior,
} from 'twenty-sdk/define';

import {
  ACTIVITIES_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  ACTIVITIES_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  ACTIVITIES_TAB_UNIVERSAL_IDENTIFIER,
  ACTIVITIES_WIDGET_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default definePageLayout({
  universalIdentifier: ACTIVITIES_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
  name: 'Taken',
  type: 'STANDALONE_PAGE',
  tabs: [
    {
      universalIdentifier: ACTIVITIES_TAB_UNIVERSAL_IDENTIFIER,
      title: 'Taken',
      position: 0,
      icon: 'IconCheckbox',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        {
          universalIdentifier: ACTIVITIES_WIDGET_UNIVERSAL_IDENTIFIER,
          title: ' ',
          type: 'FRONT_COMPONENT',
          heightBehavior: PageLayoutWidgetVerticalListHeightBehavior.TAB_VIEWPORT,
          configuration: {
            configurationType: 'FRONT_COMPONENT',
            frontComponentUniversalIdentifier: ACTIVITIES_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
          },
        },
      ],
    },
  ],
});
