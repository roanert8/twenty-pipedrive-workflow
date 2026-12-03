import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import {
  PROJECTS_NAVIGATION_MENU_ITEM_UNIVERSAL_IDENTIFIER,
  PROJECTS_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: PROJECTS_NAVIGATION_MENU_ITEM_UNIVERSAL_IDENTIFIER,
  name: 'Projecten',
  icon: 'IconBriefcase',
  color: 'blue',
  position: 0.5,
  type: NavigationMenuItemType.PAGE_LAYOUT,
  pageLayoutUniversalIdentifier: PROJECTS_PAGE_LAYOUT_UNIVERSAL_IDENTIFIER,
});
