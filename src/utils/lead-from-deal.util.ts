import type { EnrichableDeal } from 'src/types/enrichable-deal';
import { normalizeDomain } from 'src/utils/normalize-domain.util';

const text = (value: string | null | undefined) => value?.trim() || null;

// Nieuwe lead voor een deal zonder lead: bedrijf en contactpersoon komen uit de relaties van de deal,
// zodat de verrijker dezelfde gegevens ziet en er geen dubbel bedrijf of dubbele persoon ontstaat.
export const leadFromDeal = (deal: EnrichableDeal): Record<string, unknown> => {
  const person = deal.pointOfContact;
  const email = text(person?.emails?.primaryEmail);
  const linkedin = text(person?.linkedinLink?.primaryLinkUrl);
  const domain = normalizeDomain(deal.company?.domainName?.primaryLinkUrl);
  return {
    naam: {
      firstName: person?.name?.firstName?.trim() ?? '',
      lastName: person?.name?.lastName?.trim() ?? '',
    },
    functie: text(person?.jobTitle),
    bedrijfsnaam: text(deal.company?.name) ?? text(deal.name),
    bedrijfsdomein: domain,
    ...(email ? { email: { primaryEmail: email, additionalEmails: [] } } : {}),
    ...(linkedin ? { linkedin: { primaryLinkUrl: linkedin, primaryLinkLabel: '', secondaryLinks: [] } } : {}),
    importbron: 'Deal (knop Verrijken)',
    leadstatus: 'OMGEZET',
    dealId: deal.id,
    verrijkenGevraagd: true,
  };
};
