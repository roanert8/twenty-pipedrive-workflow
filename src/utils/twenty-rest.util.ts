import { RestApiClient } from 'twenty-client-sdk/rest';

type Query = Record<string, string | number | boolean | null | undefined>;

type ListResponse<T> = {
  data: Record<string, T[]>;
  pageInfo?: { hasNextPage?: boolean; endCursor?: string | null };
};

// De getypeerde client kent de eigen velden en objecten van de werkruimte niet
// (uitkomst, project, ...); daarom loopt alles via REST.
export const twentyRest = () => {
  const client = new RestApiClient();

  const list = async <T>(path: string, query: Query = {}): Promise<T[]> => {
    const records: T[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < 50; page += 1) {
      const response = await client.get<ListResponse<T>>(`/rest/${path}`, {
        query: { limit: 200, ...query, starting_after: cursor },
      });
      records.push(...(Object.values(response.data)[0] ?? []));
      if (!response.pageInfo?.hasNextPage || !response.pageInfo.endCursor) break;
      cursor = response.pageInfo.endCursor;
    }
    return records;
  };

  const getOne = async <T>(path: string, query: Query = {}): Promise<T> => {
    const response = await client.get<{ data: Record<string, T> }>(`/rest/${path}`, { query });
    return Object.values(response.data)[0];
  };

  const create = async <T>(path: string, body: unknown): Promise<T> => {
    const response = await client.post<{ data: Record<string, T> }>(`/rest/${path}`, body);
    return Object.values(response.data)[0];
  };

  const update = (path: string, body: unknown) =>
    client.request('PATCH', `/rest/${path}`, { body });

  // Zonder soft_delete wist Twenty definitief, en dat mag de app-rol niet.
  const softDelete = (path: string) =>
    client.request('DELETE', `/rest/${path}`, { query: { soft_delete: true } });

  const restore = (path: string) => client.request('PATCH', `/rest/${path}/restore`);

  return { list, getOne, create, update, softDelete, restore };
};
