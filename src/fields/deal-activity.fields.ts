import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { OPPORTUNITY_ACTIVITY_STATUS_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: OPPORTUNITY_ACTIVITY_STATUS_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'activiteitStatus',
  label: 'Activiteit',
  description: 'Automatisch bijgewerkt door n8n: gepland, te laat, geen activiteit of stilgevallen.',
  icon: 'IconCalendarStats',
  isNullable: true,
  options: [
    { position: 0, label: 'Gepland', value: 'GEPLAND', color: 'green' },
    { position: 1, label: 'Te laat', value: 'TE_LAAT', color: 'red' },
    { position: 2, label: 'Geen activiteit', value: 'GEEN_ACTIVITEIT', color: 'yellow' },
    { position: 3, label: 'Stilgevallen', value: 'STILGEVALLEN', color: 'orange' },
  ],
});
