import { CoreApiClient } from 'twenty-client-sdk/core';

// Bij "alles selecteren" komt er een filter in plaats van losse id's.
export const dealIdsFromFilter = async (filter: object): Promise<string[]> => {
  const client = new CoreApiClient();
  const ids: string[] = [];
  let after: string | undefined;
  for (let page = 0; page < 50; page += 1) {
    const { opportunities } = await client.query({
      opportunities: {
        __args: { filter: filter as never, first: 200, ...(after ? { after } : {}) },
        edges: { node: { id: true } },
        pageInfo: { hasNextPage: true, endCursor: true },
      },
    });
    ids.push(...(opportunities?.edges ?? []).map((edge: { node: { id: string } }) => edge.node.id));
    if (!opportunities?.pageInfo?.hasNextPage || !opportunities.pageInfo.endCursor) break;
    after = opportunities.pageInfo.endCursor;
  }
  return ids;
};
