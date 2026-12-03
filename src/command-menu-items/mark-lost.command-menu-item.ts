import {
  defineCommandMenuItem,
  numberOfSelectedRecords,
  STANDARD_OBJECT,
} from 'twenty-sdk/define';

import {
  LOST_COMMAND_UNIVERSAL_IDENTIFIER,
  LOST_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineCommandMenuItem({
  universalIdentifier: LOST_COMMAND_UNIVERSAL_IDENTIFIER,
  label: 'Deal verloren',
  shortLabel: 'Verloren',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT.opportunity.universalIdentifier,
  conditionalAvailabilityExpression: numberOfSelectedRecords == 1,
  frontComponentUniversalIdentifier: LOST_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
});
