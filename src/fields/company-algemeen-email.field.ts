import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';

import { COMPANY_ALGEMEEN_EMAIL_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

export default defineField({
  universalIdentifier: COMPANY_ALGEMEEN_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
  type: FieldType.EMAILS,
  name: 'algemeenEmail',
  label: 'Algemene e-mail',
  icon: 'IconMail',
  isNullable: true,
});
