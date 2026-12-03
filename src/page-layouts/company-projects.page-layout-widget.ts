import {
  definePageLayoutWidget,
  PageLayoutTabLayoutMode,
  STANDARD_OBJECT,
  STANDARD_PAGE_LAYOUT,
} from 'twenty-sdk/define';

import {
  COMPANY_PROJECTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  COMPANY_PROJECTS_WIDGET_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default definePageLayoutWidget({
  universalIdentifier: COMPANY_PROJECTS_WIDGET_UNIVERSAL_IDENTIFIER,
  pageLayoutTabUniversalIdentifier:
    STANDARD_PAGE_LAYOUT.companyRecordPage.tabs.home.universalIdentifier,
  title: 'Projecten',
  type: 'FRONT_COMPONENT',
  objectUniversalIdentifier: STANDARD_OBJECT.company.universalIdentifier,
  position: { layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST, index: 20 },
  configuration: {
    configurationType: 'FRONT_COMPONENT',
    frontComponentUniversalIdentifier: COMPANY_PROJECTS_FRONT_COMPONENT_UNIVERSAL_IDENTIFIER,
  },
});
