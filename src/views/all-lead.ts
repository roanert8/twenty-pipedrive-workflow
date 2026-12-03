import { defineView } from 'twenty-sdk/define';

import {
  LEAD_NAAM_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_BEDRIJFSNAAM_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_FUNCTIE_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_MOBIEL_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_VERRIJKINGSSTATUS_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_LEADSTATUS_FIELD_UNIVERSAL_IDENTIFIER,
  LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
  LEADS_TABLE_VIEW_UNIVERSAL_IDENTIFIER,
} from 'src/constants/lead-identifiers';

export default defineView({
  universalIdentifier: LEADS_TABLE_VIEW_UNIVERSAL_IDENTIFIER,
  name: 'Leads',
  objectUniversalIdentifier: LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
  type: 'TABLE',
  icon: 'IconTable',
  position: 0,
  fields: [
    {
      universalIdentifier: '6e065ceb-54de-43fc-b576-7b1f9c9f6a21',
      fieldMetadataUniversalIdentifier: LEAD_NAAM_FIELD_UNIVERSAL_IDENTIFIER,
      position: 0,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: 'c00d4530-94ff-4f9a-86a1-0f87fad035f6',
      fieldMetadataUniversalIdentifier: LEAD_BEDRIJFSNAAM_FIELD_UNIVERSAL_IDENTIFIER,
      position: 1,
      isVisible: true,
      size: 200,
    },
    {
      universalIdentifier: 'b9bd6801-75e8-4dbf-9cf3-130660bba186',
      fieldMetadataUniversalIdentifier: LEAD_FUNCTIE_FIELD_UNIVERSAL_IDENTIFIER,
      position: 2,
      isVisible: true,
      size: 180,
    },
    {
      universalIdentifier: 'eb93b044-cd3f-4e79-805c-67a1fc551873',
      fieldMetadataUniversalIdentifier: LEAD_EMAIL_FIELD_UNIVERSAL_IDENTIFIER,
      position: 3,
      isVisible: true,
      size: 220,
    },
    {
      universalIdentifier: 'c7190705-ef84-4047-b4c1-3cfb3bad2f7b',
      fieldMetadataUniversalIdentifier: LEAD_MOBIEL_FIELD_UNIVERSAL_IDENTIFIER,
      position: 4,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '07e16508-b571-4223-959b-4f7649a19a7e',
      fieldMetadataUniversalIdentifier: LEAD_VERRIJKINGSSTATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 5,
      isVisible: true,
      size: 150,
    },
    {
      universalIdentifier: '07be7634-0337-4317-8bcc-b4af4ccfd814',
      fieldMetadataUniversalIdentifier: LEAD_LEADSTATUS_FIELD_UNIVERSAL_IDENTIFIER,
      position: 6,
      isVisible: true,
      size: 130,
    },
  ],
});
