import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { VERRIJKINGSSTATUS_OPTIONS } from 'src/constants/verrijkingsstatus-options';
import { DEAL_VERRIJKINGSSTATUS_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_VERRIJKINGSSTATUS_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'verrijkingsstatus',
  label: 'Verrijkingsstatus',
  icon: 'IconProgressCheck',
  description: 'Verrijkingsstatus van de lead bij het omzetten.',
  isNullable: true,
  options: [...VERRIJKINGSSTATUS_OPTIONS],
});
