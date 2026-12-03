import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  ROT_DREMPEL_DAGEN_FIELD_UNIVERSAL_IDENTIFIER,
  ROT_DREMPEL_FASE_FIELD_UNIVERSAL_IDENTIFIER,
  ROT_DREMPEL_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/rot-identifiers';

// Na hoeveel dagen in een fase een deal "rot". Eén record per fase, plus STANDAARD als terugval.
// Wordt ingesteld via Instellingen > Rottende deals.
export default defineObject({
  universalIdentifier: ROT_DREMPEL_OBJECT_UNIVERSAL_IDENTIFIER,
  nameSingular: 'rotDrempel',
  namePlural: 'rotDrempels',
  labelSingular: 'Rotdrempel',
  labelPlural: 'Rotdrempels',
  icon: 'IconHourglass',
  labelIdentifierFieldMetadataUniversalIdentifier: ROT_DREMPEL_FASE_FIELD_UNIVERSAL_IDENTIFIER,
  fields: [
    {
      universalIdentifier: ROT_DREMPEL_FASE_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.TEXT,
      name: 'fase',
      label: 'Fase',
      icon: 'IconProgressCheck',
      description: 'Waarde van de fase (bijv. PROSPECT) of STANDAARD.',
      isNullable: true,
    },
    {
      universalIdentifier: ROT_DREMPEL_DAGEN_FIELD_UNIVERSAL_IDENTIFIER,
      type: FieldType.NUMBER,
      name: 'dagen',
      label: 'Dagen',
      icon: 'IconHourglass',
      description: 'Na zoveel dagen in de fase is de deal stil.',
      isNullable: true,
    },
  ],
});
