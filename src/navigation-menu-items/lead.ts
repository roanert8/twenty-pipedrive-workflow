import { defineNavigationMenuItem, NavigationMenuItemType } from 'twenty-sdk/define';

import { LEADS_TABLE_VIEW_UNIVERSAL_IDENTIFIER } from 'src/constants/lead-identifiers';

export default defineNavigationMenuItem({
  universalIdentifier: '936a87b2-074b-4c23-b336-36e046eea2df',
  name: 'Leads',
  icon: 'IconAddressBook',
  color: 'green',
  position: -1,
  type: NavigationMenuItemType.VIEW,
  viewUniversalIdentifier: LEADS_TABLE_VIEW_UNIVERSAL_IDENTIFIER,
});
