import type { LeadDealSource } from 'src/types/lead-deal-source';

// Geen imports met runtime-code: het backfill-script in scripts/ laadt dit bestand rechtstreeks in Node.

const text = (value: string | null | undefined) => value?.trim() || null;

const phone = (value: LeadDealSource['mobiel']) =>
  value?.primaryPhoneNumber?.trim()
    ? {
        primaryPhoneNumber: value.primaryPhoneNumber.trim(),
        primaryPhoneCallingCode: value.primaryPhoneCallingCode ?? '',
        primaryPhoneCountryCode: value.primaryPhoneCountryCode ?? '',
        additionalPhones: [],
      }
    : null;

const link = (url: string | null | undefined) => {
  const value = text(url);
  return value ? { primaryLinkUrl: value, primaryLinkLabel: '', secondaryLinks: [] } : null;
};

const fullName = (naam: LeadDealSource['naam']) => {
  const firstName = naam?.firstName?.trim() ?? '';
  const lastName = naam?.lastName?.trim() ?? '';
  return /\p{L}/u.test(`${firstName}${lastName}`) ? { firstName, lastName } : null;
};

// Dealvelden uit een lead; lege leadvelden blijven weg, zodat ze niets overschrijven.
// Hergebruikte dealvelden: e-mail -> contactEmail, mobiel -> contactTelefoon,
// linkedin -> contactLinkedin, bedrijfsdomein -> website.
export const dealFieldsFromLead = (lead: LeadDealSource): Record<string, unknown> => {
  const email = text(lead.email?.primaryEmail);
  const fields: Record<string, unknown> = {
    contactNaam: fullName(lead.naam),
    contactFunctie: text(lead.functie),
    contactEmail: email ? { primaryEmail: email, additionalEmails: [] } : null,
    contactTelefoon: phone(lead.mobiel),
    contactLinkedin: link(lead.linkedin?.primaryLinkUrl),
    herkomstContact: text(lead.herkomstContact),
    bedrijfsnaam: text(lead.bedrijfsnaam),
    website: link(lead.bedrijfsdomein),
    vastNummer: phone(lead.vastNummer),
    plaats: text(lead.plaats),
    bedrijfsgrootte: text(lead.bedrijfsgrootte),
    sector: text(lead.sector),
    kvkNummer: text(lead.kvkNummer),
    verrijkingsstatus: text(lead.verrijkingsstatus),
    verrijktOp: text(lead.verrijktOp),
    verrijkingsbron: text(lead.verrijkingsbron),
    herkomstMobiel: text(lead.herkomstMobiel),
    importbron: text(lead.importbron),
  };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== null));
};
