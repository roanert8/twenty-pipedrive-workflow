import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { TASK_ACTIVITY_TYPE_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: TASK_ACTIVITY_TYPE_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.task.universalIdentifier,
  type: FieldType.SELECT,
  name: 'activiteitType',
  label: 'Soort',
  description: 'Soort activiteit: bellen, meeting, e-mail of taak.',
  icon: 'IconListDetails',
  isNullable: true,
  options: [
    { position: 0, label: 'Bellen', value: 'BELLEN', color: 'blue' },
    { position: 1, label: 'Meeting', value: 'MEETING', color: 'purple' },
    { position: 2, label: 'E-mail', value: 'EMAIL', color: 'sky' },
    { position: 3, label: 'Taak', value: 'TAAK', color: 'gray' },
  ],
});
