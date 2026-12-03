import type { DealEnrichmentCounts } from 'src/front-components/utils/request-deal-enrichment.util';

type Notice = { message: string; variant: 'success' | 'info' | 'error' };

const deals = (count: number) => `${count} ${count === 1 ? 'deal' : 'deals'}`;

export const dealEnrichmentNotice = ({ started, skipped, failed }: DealEnrichmentCounts): Notice => {
  if (started + skipped + failed === 0) return { message: 'Geen deals geselecteerd', variant: 'info' };
  const parts = [`Verrijking gestart voor ${deals(started)}`];
  if (skipped > 0) parts.push(`${skipped} overgeslagen (niet benaderen)`);
  if (failed > 0) parts.push(`${failed} mislukt. Probeer het opnieuw.`);
  const variant = failed > 0 ? 'error' : started > 0 ? 'success' : 'info';
  return { message: parts.join(', '), variant };
};
