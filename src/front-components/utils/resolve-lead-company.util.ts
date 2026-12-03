import type { LeadCompany, LeadOverviewRecord } from 'src/types/lead-overview';

export type LeadCompanyView = Pick<
  LeadCompany,
  'grootte' | 'zekerheidGrootte' | 'sector' | 'techstack'
> & {
  id: string | null;
  name: string | null;
  website: string | null;
  city: string | null;
  linkedin: string | null;
  street: string | null;
  postcode: string | null;
  generalEmail: string | null;
  generalPhone: { number: string; callingCode: string } | null;
  kvkNummer: string | null;
};

const filled = (value: string | null | undefined) => value?.trim() || null;

// Live uit de koppeling; zonder koppeling (of bij een leeg veld) de tekst op de lead.
export const resolveLeadCompany = (lead: LeadOverviewRecord): LeadCompanyView | null => {
  const company = lead.bedrijf ?? null;
  const name = filled(company?.name) ?? filled(lead.bedrijfsnaam);
  const website = filled(company?.domainName?.primaryLinkUrl) ?? filled(lead.bedrijfsdomein);
  if (!company && !name && !website) return null;
  return {
    id: company?.id ?? null,
    name,
    website,
    city: filled(company?.address?.addressCity),
    grootte: company?.grootte ?? null,
    zekerheidGrootte: company?.zekerheidGrootte ?? null,
    sector: company?.sector ?? null,
    techstack: filled(company?.techstack),
    linkedin: filled(company?.linkedinLink?.primaryLinkUrl),
    street: filled(company?.address?.addressStreet1),
    postcode: filled(company?.address?.addressPostcode),
    generalEmail: filled(company?.algemeenEmail?.primaryEmail),
    generalPhone: filled(company?.vastNummer?.primaryPhoneNumber)
      ? {
          number: (company?.vastNummer?.primaryPhoneNumber ?? '').trim(),
          callingCode: company?.vastNummer?.primaryPhoneCallingCode ?? '',
        }
      : null,
    kvkNummer: filled(company?.kvkNummer),
  };
};
