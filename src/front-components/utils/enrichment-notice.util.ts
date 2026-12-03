import type { EnrichmentCounts } from 'src/front-components/utils/request-lead-enrichment.util';

type Notice = { message: string; variant: 'success' | 'info' | 'error' };

export const enrichmentNotice = ({ requested, skipped, failed }: EnrichmentCounts): Notice => {
  if (requested + skipped + failed === 0) {
    return { message: 'Geen leads geselecteerd', variant: 'info' };
  }
  const summary = `${requested} ${requested === 1 ? 'lead' : 'leads'} aangevraagd, ${skipped} overgeslagen (niet benaderen)`;
  if (failed > 0) {
    return { message: `${summary}, ${failed} mislukt. Probeer het opnieuw.`, variant: 'error' };
  }
  return { message: summary, variant: requested > 0 ? 'success' : 'info' };
};
