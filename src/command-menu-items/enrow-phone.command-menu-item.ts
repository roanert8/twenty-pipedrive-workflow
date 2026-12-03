import { defineCommandMenuItem } from 'twenty-sdk/define';

import {
  LEAD_ENROW_COMMAND_UNIVERSAL_IDENTIFIER,
  LEAD_ENROW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/lead-identifiers';

export default defineCommandMenuItem({
  universalIdentifier: LEAD_ENROW_COMMAND_UNIVERSAL_IDENTIFIER,
  label: '06 via Enrow',
  shortLabel: '06 via Enrow',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  availabilityObjectUniversalIdentifier: LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
  frontComponentUniversalIdentifier: LEAD_ENROW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
});
