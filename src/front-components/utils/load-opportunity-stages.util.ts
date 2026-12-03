import { MetadataApiClient } from 'twenty-client-sdk/metadata';

import { type FieldOption, loadFieldOptions } from 'src/front-components/utils/load-field-options.util';

// Fases van de deal buiten een dealpagina (bijv. in de instellingen): eerst het object opzoeken.
export const loadOpportunityStages = async (): Promise<FieldOption[]> => {
  const result = await new MetadataApiClient().query({
    objects: {
      __args: { paging: { first: 500 }, filter: {} },
      edges: { node: { id: true, nameSingular: true } },
    },
  });
  const id = result.objects?.edges?.find((edge) => edge.node.nameSingular === 'opportunity')?.node.id;
  if (!id) throw new Error('Object opportunity niet gevonden');
  return loadFieldOptions(id, 'stage');
};
