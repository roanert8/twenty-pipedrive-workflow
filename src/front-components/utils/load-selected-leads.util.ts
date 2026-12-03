import { CoreApiClient } from 'twenty-client-sdk/core';

import { twentyRest } from 'src/utils/twenty-rest.util';

const CHUNK = 80;

export const leadIdsFromFilter = async (filter: object): Promise<string[]> => {
  const client = new CoreApiClient();
  const ids: string[] = [];
  let after: string | undefined;
  for (let page = 0; page < 50; page += 1) {
    const { leads } = await client.query({
      leads: {
        __args: { filter, first: 200, ...(after ? { after } : {}) },
        edges: { node: { id: true } },
        pageInfo: { hasNextPage: true, endCursor: true },
      },
    });
    ids.push(...(leads?.edges ?? []).map((edge: { node: { id: string } }) => edge.node.id));
    if (!leads?.pageInfo?.hasNextPage || !leads.pageInfo.endCursor) break;
    after = leads.pageInfo.endCursor;
  }
  return ids;
};

export const loadLeadsByIds = async <T>(ids: string[]): Promise<T[]> => {
  const rest = twentyRest();
  const leads: T[] = [];
  for (let start = 0; start < ids.length; start += CHUNK) {
    const chunk = ids.slice(start, start + CHUNK).map((id) => `"${id}"`).join(',');
    leads.push(...(await rest.list<T>('leads', { filter: `id[in]:[${chunk}]`, depth: 0 })));
  }
  return leads;
};
