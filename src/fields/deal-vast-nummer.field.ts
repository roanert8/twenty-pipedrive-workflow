import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { DEAL_VAST_NUMMER_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_VAST_NUMMER_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.PHONES,
  name: 'vastNummer',
  label: 'Algemeen nummer',
  icon: 'IconPhone',
  description: 'Algemeen nummer van het bedrijf, overgenomen van de lead.',
  isNullable: true,
});
