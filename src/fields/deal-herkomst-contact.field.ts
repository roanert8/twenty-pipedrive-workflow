import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { DEAL_HERKOMST_CONTACT_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_HERKOMST_CONTACT_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.TEXT,
  name: 'herkomstContact',
  label: 'Herkomst contactgegevens',
  icon: 'IconRoute',
  description: 'Waar e-mail, mobiel, algemeen nummer en LinkedIn vandaan komen.',
  isNullable: true,
});
