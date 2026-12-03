// Loopt er al een verrijking? Dan zet de knop de vlag niet opnieuw (geen dubbele start).
export const isEnrichmentRunning = (lead: {
  verrijkenGevraagd?: boolean | null;
  verrijkingsstatus?: string | null;
}): boolean => Boolean(lead.verrijkenGevraagd) || lead.verrijkingsstatus === 'BEZIG';
