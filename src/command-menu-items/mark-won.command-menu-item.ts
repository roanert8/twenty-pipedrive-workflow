import {
  defineCommandMenuItem,
  numberOfSelectedRecords,
  STANDARD_OBJECT,
} from 'twenty-sdk/define';

import {
  WON_COMMAND_UNIVERSAL_IDENTIFIER,
  WON_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineCommandMenuItem({
  universalIdentifier: WON_COMMAND_UNIVERSAL_IDENTIFIER,
  label: 'Deal gewonnen',
  shortLabel: 'Gewonnen',
  isPinned: true,
  availabilityType: 'RECORD_SELECTION',
  availabilityObjectUniversalIdentifier:
    STANDARD_OBJECT.opportunity.universalIdentifier,
  conditionalAvailabilityExpression: numberOfSelectedRecords == 1,
  frontComponentUniversalIdentifier: WON_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
});
