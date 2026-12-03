import { defineCommandMenuItem } from 'twenty-sdk/define';

import {
  LEAD_CONVERT_COMMAND_UNIVERSAL_IDENTIFIER,
  LEAD_CONVERT_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/lead-identifiers';

export default defineCommandMenuItem({
  universalIdentifier: LEAD_CONVERT_COMMAND_UNIVERSAL_IDENTIFIER,
  label: 'Omzetten naar deal',
  shortLabel: 'Omzetten naar deal',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  availabilityObjectUniversalIdentifier: LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
  frontComponentUniversalIdentifier: LEAD_CONVERT_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
});
