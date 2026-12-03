import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { DEAL_VERRIJKINGSBRON_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_VERRIJKINGSBRON_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.TEXT,
  name: 'verrijkingsbron',
  label: 'Verrijkingsbron',
  icon: 'IconRoute',
  description: 'Welke stap de gegevens heeft gevonden.',
  isNullable: true,
});
