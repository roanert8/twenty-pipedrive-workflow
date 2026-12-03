import { defineCommandMenuItem, STANDARD_OBJECT } from 'twenty-sdk/define';

import {
  DEAL_ENRICH_COMMAND_UNIVERSAL_IDENTIFIER,
  DEAL_ENRICH_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/deal-lead-identifiers';

export default defineCommandMenuItem({
  universalIdentifier: DEAL_ENRICH_COMMAND_UNIVERSAL_IDENTIFIER,
  label: 'Verrijken',
  shortLabel: 'Verrijken',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  availabilityObjectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  frontComponentUniversalIdentifier: DEAL_ENRICH_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
});
