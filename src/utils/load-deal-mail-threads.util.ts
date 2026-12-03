import type { twentyRest } from 'src/utils/twenty-rest.util';

type ThreadTarget = {
  messageThreadId: string;
  targetOpportunityId: string | null;
  targetPersonId: string | null;
  targetCompanyId: string | null;
};

export type DealRef = {
  id: string;
  pointOfContactId: string | null;
  companyId: string | null;
};

// Geeft per deal de gekoppelde mailthreads: op de deal zelf, de contactpersoon of het bedrijf.
export const loadDealMailThreads = async (
  rest: ReturnType<typeof twentyRest>,
  deals: DealRef[],
): Promise<Map<string, Set<string>>> => {
  const threadsByDeal = new Map<string, Set<string>>();
  if (deals.length === 0) return threadsByDeal;
  const targets = await rest.list<ThreadTarget>('messageThreadTargets', { depth: 0 });
  for (const deal of deals) {
    const threads = new Set(
      targets
        .filter(
          (target) =>
            target.targetOpportunityId === deal.id ||
            (deal.pointOfContactId !== null && target.targetPersonId === deal.pointOfContactId) ||
            (deal.companyId !== null && target.targetCompanyId === deal.companyId),
        )
        .map((target) => target.messageThreadId),
    );
    threadsByDeal.set(deal.id, threads);
  }
  return threadsByDeal;
};
