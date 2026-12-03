import type { EnrichableDeal } from 'src/types/enrichable-deal';
import type { WatchedLead } from 'src/types/watched-lead';
import { isEnrichmentRunning } from 'src/utils/is-enrichment-running.util';
import { leadFromDeal } from 'src/utils/lead-from-deal.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

export type DealEnrichmentCounts = { started: number; created: number; skipped: number; failed: number };

type LinkedLead = {
  id: string;
  nietBenaderen: boolean | null;
  verrijkenGevraagd?: boolean | null;
  verrijkingsstatus?: string | null;
  verrijktOp?: string | null;
};

// Per deal: gekoppelde lead(s) krijgen de vlag; zonder lead wordt er eerst één gemaakt en gekoppeld.
// De vlag verrijkenGevraagd wordt elke minuut door de n8n-flow "knop Verrijken oppakken" opgepakt.
// Loopt er al een verrijking, dan wordt die alleen gevolgd en niet opnieuw gestart.
export const requestDealEnrichment = async (
  dealIds: string[],
  onProgress?: (progress: number) => Promise<void>,
): Promise<DealEnrichmentCounts & { watched: WatchedLead[] }> => {
  const rest = twentyRest();
  const counts: DealEnrichmentCounts = { started: 0, created: 0, skipped: 0, failed: 0 };
  const watched: WatchedLead[] = [];
  for (const [index, dealId] of dealIds.entries()) {
    try {
      const leads = await rest.list<LinkedLead>('leads', { filter: `dealId[eq]:${dealId}`, depth: 0 });
      if (leads.length === 0) {
        const deal = await rest.getOne<EnrichableDeal>(`opportunities/${dealId}`, { depth: 1 });
        const lead = await rest.create<{ id: string }>('leads', leadFromDeal(deal));
        counts.created += 1;
        counts.started += 1;
        if (lead?.id) watched.push({ id: lead.id, startVerrijktOp: null });
      } else {
        const open = leads.filter((lead) => !lead.nietBenaderen);
        for (const lead of open) {
          if (!isEnrichmentRunning(lead)) {
            await rest.update(`leads/${lead.id}`, { verrijkenGevraagd: true });
          }
          watched.push({ id: lead.id, startVerrijktOp: lead.verrijktOp ?? null });
        }
        if (open.length > 0) counts.started += 1;
        else counts.skipped += 1;
      }
    } catch {
      counts.failed += 1;
    }
    await onProgress?.((index + 1) / dealIds.length);
  }
  return { ...counts, watched };
};
