import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import {
  ACTIVITIES_NAVIGATION_MENU_ITEM_UNIVERSAL_IDENTIFIER,
  ACTIVITIES_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: ACTIVITIES_NAVIGATION_MENU_ITEM_UNIVERSAL_IDENTIFIER,
  name: 'Taken',
  icon: 'IconCheckbox',
  color: 'turquoise',
  position: 1,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier: ACTIVITIES_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
});
