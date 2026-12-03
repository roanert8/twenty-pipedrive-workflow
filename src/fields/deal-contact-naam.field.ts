import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { DEAL_CONTACT_NAAM_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_CONTACT_NAAM_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.FULL_NAME,
  name: 'contactNaam',
  label: 'Naam',
  icon: 'IconUser',
  description: 'Naam van de contactpersoon, overgenomen van de lead.',
  isNullable: true,
});
