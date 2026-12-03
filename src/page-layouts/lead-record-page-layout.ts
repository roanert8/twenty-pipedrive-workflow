import { definePageLayout, PageLayoutTabLayoutMode, PageLayoutType } from 'twenty-sdk/define';

import {
  LEAD_BRIEFING_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  LEAD_BRIEFING_TAB_UNIVERSAL_IDENTIFIER,
  LEAD_BRIEFING_WIDGET_UNIVERSAL_IDENTIFIER,
  LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
  LEAD_OVERVIEW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  LEAD_OVERVIEW_TAB_UNIVERSAL_IDENTIFIER,
  LEAD_OVERVIEW_WIDGET_UNIVERSAL_IDENTIFIER,
} from 'src/constants/lead-identifiers';

export default definePageLayout({
  universalIdentifier: '2f9c8725-3e57-4bcd-886f-5651efa16efa',
  name: 'Default Lead Layout',
  type: PageLayoutType.RECORD_PAGE,
  objectUniversalIdentifier: '9870b107-4138-4af9-ae51-61a0545e0357',
  tabs: [
    {
      universalIdentifier: LEAD_OVERVIEW_TAB_UNIVERSAL_IDENTIFIER,
      title: 'Focus',
      position: 15,
      icon: 'IconTarget',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        {
          universalIdentifier: LEAD_OVERVIEW_WIDGET_UNIVERSAL_IDENTIFIER,
          title: 'Overzicht',
          type: 'FRONT_COMPONENT',
          objectUniversalIdentifier: LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
          configuration: {
            configurationType: 'FRONT_COMPONENT',
            frontComponentUniversalIdentifier: LEAD_OVERVIEW_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
          },
        },
      ],
    },
    {
      universalIdentifier: LEAD_BRIEFING_TAB_UNIVERSAL_IDENTIFIER,
      title: 'Briefing',
      position: 16,
      icon: 'IconFileText',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        {
          universalIdentifier: LEAD_BRIEFING_WIDGET_UNIVERSAL_IDENTIFIER,
          title: 'Briefing',
          type: 'FRONT_COMPONENT',
          objectUniversalIdentifier: LEAD_OBJECT_UNIVERSAL_IDENTIFIER,
          configuration: {
            configurationType: 'FRONT_COMPONENT',
            frontComponentUniversalIdentifier: LEAD_BRIEFING_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
          },
        },
      ],
    },
    {
      universalIdentifier: '0c584ebe-bd04-417d-b1af-cfa92fa86985',
      title: 'Home',
      position: 10,
      icon: 'IconHome',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        {
          universalIdentifier: '2861c584-6ef6-4f96-ae42-d27f29c49902',
          title: 'Fields',
          type: 'FIELDS',
          configuration: {
            configurationType: 'FIELDS',
            viewUniversalIdentifier: 'c81a88b6-b152-4dc7-8788-63762a8131ad',
          },
        },
      ],
    },
    {
      universalIdentifier: 'fa1a722c-c6ff-4eec-95ad-dd7eb532d609',
      title: 'Timeline',
      position: 20,
      icon: 'IconTimelineEvent',
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      widgets: [
        {
          universalIdentifier: 'e8bf71d9-ac50-4fb2-ac8d-5d4960ef91e7',
          title: 'Timeline',
          type: 'TIMELINE',
          configuration: {
            configurationType: 'TIMELINE',
          },
        },
      ],
    },
  ],
});
