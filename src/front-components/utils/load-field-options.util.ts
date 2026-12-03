import { MetadataApiClient } from 'twenty-client-sdk/metadata';

export type FieldOption = { value: string; label: string; position?: number };

// Opties komen uit het veld zelf, zodat wijzigingen in Twenty direct meelopen.
export const loadFieldOptions = async (
  objectMetadataId: string,
  fieldName: string,
): Promise<FieldOption[]> => {
  const client = new MetadataApiClient();
  const result = await client.query({
    fields: {
      __args: {
        paging: { first: 500 },
        filter: { objectMetadataId: { eq: objectMetadataId } },
      },
      edges: { node: { name: true, options: true } },
    },
  });
  const field = result.fields?.edges?.find((edge) => edge.node.name === fieldName)?.node;
  const options = (field?.options ?? []) as FieldOption[];
  return [...options].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
};

// Opties van een veld op een object dat per workspace een eigen metadata-id heeft
// (bijv. het eigen object "project"): eerst het object op naam opzoeken.
export const loadFieldOptionsByObjectName = async (
  objectNameSingular: string,
  fieldName: string,
): Promise<FieldOption[]> => {
  const result = await new MetadataApiClient().query({
    objects: {
      __args: { paging: { first: 500 }, filter: {} },
      edges: { node: { id: true, nameSingular: true } },
    },
  });
  const id = result.objects?.edges?.find((edge) => edge.node.nameSingular === objectNameSingular)
    ?.node.id;
  if (!id) throw new Error(`Object ${objectNameSingular} niet gevonden`);
  return loadFieldOptions(id, fieldName);
};
