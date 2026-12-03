import { defineField, FieldType, STANDARD_OBJECT } from 'twenty-sdk/define';
import { SECTOR_LABELS } from 'src/constants/lead-overview-labels';
import { selectOptionsFromLabels } from 'src/utils/select-options-from-labels.util';
import { DEAL_SECTOR_FIELD_UNIVERSAL_IDENTIFIER } from 'src/constants/deal-lead-identifiers';

export default defineField({
  universalIdentifier: DEAL_SECTOR_FIELD_UNIVERSAL_IDENTIFIER,
  objectUniversalIdentifier: STANDARD_OBJECT.opportunity.universalIdentifier,
  type: FieldType.SELECT,
  name: 'sector',
  label: 'Sector',
  icon: 'IconBriefcase',
  description: 'Sector van het bedrijf, overgenomen van de lead.',
  isNullable: true,
  options: selectOptionsFromLabels(SECTOR_LABELS),
});
