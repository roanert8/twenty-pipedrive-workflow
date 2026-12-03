import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { COMPANY_KVK_NUMMER_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_KVK_NUMMER_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
  type: FieldType.TEXT,
  name: 'kvkNummer',
  label: 'KVK-nummer',
  icon: 'IconId',
  description: 'Van de eigen site (footer, colofon of voorwaarden).',
  isNullable: true,
});
