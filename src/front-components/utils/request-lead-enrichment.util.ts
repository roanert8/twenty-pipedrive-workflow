import type { WatchedLead } from 'src/types/watched-lead';
import { isEnrichmentRunning } from 'src/utils/is-enrichment-running.util';
import { twentyRest } from 'src/utils/twenty-rest.util';

export type EnrichableLead = {
  id: string;
  nietBenaderen: boolean | null;
  verrijkenGevraagd?: boolean | null;
  verrijkingsstatus?: string | null;
  verrijktOp?: string | null;
};

export type EnrichmentCounts = { requested: number; skipped: number; failed: number };

// Zet alleen de vlag; een n8n-taak pakt die op. De browser praat nooit met n8n.
// Een lead waarvoor al een verrijking loopt, krijgt de vlag niet opnieuw maar wordt wel gevolgd.
export const requestLeadEnrichment = async (
  leads: EnrichableLead[],
  onProgress?: (progress: number) => Promise<void>,
): Promise<EnrichmentCounts & { watched: WatchedLead[] }> => {
  const rest = twentyRest();
  const counts: EnrichmentCounts = { requested: 0, skipped: 0, failed: 0 };
  const watched: WatchedLead[] = [];
  for (const [index, lead] of leads.entries()) {
    if (lead.nietBenaderen) {
      counts.skipped += 1;
    } else {
      try {
        if (!isEnrichmentRunning(lead)) {
          await rest.update(`leads/${lead.id}`, { verrijkenGevraagd: true });
        }
        counts.requested += 1;
        watched.push({ id: lead.id, startVerrijktOp: lead.verrijktOp ?? null });
      } catch {
        counts.failed += 1;
      }
    }
    await onProgress?.((index + 1) / leads.length);
  }
  return { ...counts, watched };
};
