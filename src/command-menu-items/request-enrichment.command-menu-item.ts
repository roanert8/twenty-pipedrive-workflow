import { defineCommandMenuItem } from 'twenty-sdk/define';

import {
  LEAD_ENRICH_COMMAND_UNIVERSAL_IDENTIFIER,
  LEAD_ENRICH_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/lead-identifiers';

export default defineCommandMenuItem({
  universalIdentifier: LEAD_ENRICH_COMMAND_UNIVERSAL_IDENTIFIER,
  label: 'Verrijken',
  shortLabel: 'Verrijken',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  availabilityObjectUniversalIdentifier: LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
  frontComponentUniversalIdentifier: LEAD_ENRICH_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
});
