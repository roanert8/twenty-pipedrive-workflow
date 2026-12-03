import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { DEAL_BEDRIJFSNAAM_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_BEDRIJFSNAAM_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.TEXT,
  name: 'bedrijfsnaam',
  label: 'Bedrijf',
  icon: 'IconBuildingSkyscraper',
  description: 'Bedrijfsnaam zoals op de lead.',
  isNullable: true,
});
