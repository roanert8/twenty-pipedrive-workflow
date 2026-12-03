import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { DEAL_FASE_SINDS_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/rot-identifiers';

export default defineField({
  universalIdentifier: DEAL_FASE_SINDS_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'faseSinds',
  label: 'In fase sinds',
  icon: 'IconCalendarTime',
  description: 'Moment van de laatste fasewissel; bijgewerkt door de fasebalk in Focus.',
  isNullable: true,
});
