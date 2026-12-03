import { defineSettingsMenuItem } from 'twenty-sdk/define';

import {
  ROT_SETTINGS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  ROT_SETTINGS_MENU_ITEM_UNIVERSAL_IDENTIFIER,
} from 'src/constants/rot-identifiers';

export default defineSettingsMenuItem({
  universalIdentifier: ROT_SETTINGS_MENU_ITEM_UNIVERSAL_IDENTIFIER,
  frontComponentUniversalIdentifier: ROT_SETTINGS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  title: 'Rottende deals',
  icon: 'IconHourglass',
  scope: 'WORKSPACE',
  slug: 'rottende-deals',
});
