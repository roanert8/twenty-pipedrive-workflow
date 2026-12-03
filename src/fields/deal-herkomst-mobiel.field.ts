import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { DEAL_HERKOMST_MOBIEL_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_HERKOMST_MOBIEL_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.TEXT,
  name: 'herkomstMobiel',
  label: 'Herkomst mobiel',
  icon: 'IconLink',
  description: 'URL of leverancier van het mobiele nummer.',
  isNullable: true,
});
