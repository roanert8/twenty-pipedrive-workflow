import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { DEAL_KVK_NUMMER_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_KVK_NUMMER_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.TEXT,
  name: 'kvkNummer',
  label: 'KVK-nummer',
  icon: 'IconId',
  description: 'Van de eigen site van het bedrijf.',
  isNullable: true,
});
