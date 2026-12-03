import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { OPPORTUNITY_LAST_ACTIVITY_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: OPPORTUNITY_LAST_ACTIVITY_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'laatsteActiviteit',
  label: 'Laatste activiteit',
  description: 'Automatisch: laatste notitie, afgeronde taak, e-mail of fasewissel.',
  icon: 'IconClockHour4',
  isNullable: true,
});
