import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { DEAL_VERRIJKT_OP_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_VERRIJKT_OP_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.DATE_TIME,
  name: 'verrijktOp',
  label: 'Verrijkt op',
  icon: 'IconCalendarCheck',
  description: 'Wanneer de lead voor het laatst is verrijkt.',
  isNullable: true,
});
