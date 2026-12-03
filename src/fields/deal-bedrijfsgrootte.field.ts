import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { GROOTTE_LABELS } from 'src/constants/lead-overview-labels';
import { selectOptionsFromLabels } from 'src/utils/select-options-from-labels.util';
import { DEAL_BEDRIJFSGROOTTE_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_BEDRIJFSGROOTTE_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'bedrijfsgrootte',
  label: 'Bedrijfsgrootte',
  icon: 'IconUsers',
  description: 'Aantal medewerkers, geschat uit de verrijking.',
  isNullable: true,
  options: selectOptionsFromLabels(GROOTTE_LABELS),
});
