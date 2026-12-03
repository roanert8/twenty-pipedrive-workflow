// Geen imports met runtime-code: het backfill-script in scripts/ laadt dit bestand rechtstreeks in Node.

type Phones = {
  primaryPhoneNumber?: string | null;
  primaryPhoneCallingCode?: string | null;
  primaryPhoneCountryCode?: string | null;
  additionalPhones?: { number?: string | null; callingCode?: string | null; countryCode?: string | null }[] | null;
} | null;

type Contact = {
  pointOfContact?: {
    name?: { firstName?: string | null; lastName?: string | null } | null;
    jobTitle?: string | null;
    emails?: { primaryEmail?: string | null } | null;
    phones?: Phones;
    linkedinLink?: { primaryLinkUrl?: string | null } | null;
  } | null;
  company?: {
    name?: string | null;
    domainName?: { primaryLinkUrl?: string | null } | null;
    address?: { addressCity?: string | null } | null;
    sector?: string | null;
    kvkNummer?: string | null;
    vastNummer?: Phones;
  } | null;
};

type Phone = { number: string; callingCode: string; countryCode: string };

const text = (value: string | null | undefined) => value?.trim() || null;

const phonesOf = (phones: Phones): Phone[] => [
  ...(phones?.primaryPhoneNumber?.trim()
    ? [
        {
          number: phones.primaryPhoneNumber.trim(),
          callingCode: phones.primaryPhoneCallingCode ?? '',
          countryCode: phones.primaryPhoneCountryCode ?? '',
        },
      ]
    : []),
  ...(phones?.additionalPhones ?? []).flatMap((phone) =>
    phone.number?.trim()
      ? [{ number: phone.number.trim(), callingCode: phone.callingCode ?? '', countryCode: phone.countryCode ?? '' }]
      : [],
  ),
];

// Bij het omzetten krijgt een persoon zonder mobiel het vaste nummer als hoofdnummer; dat is geen mobiel.
const isMobile = ({ number, callingCode }: Phone) => {
  if (callingCode && callingCode.replace(/\D/g, '') !== '31') return true;
  const digits = number.replace(/\D/g, '').replace(/^0+/, '');
  const national = digits.length > 9 && digits.startsWith('31') ? digits.slice(2) : digits;
  return national.startsWith('6');
};

const phoneField = (phone: Phone | undefined) =>
  phone
    ? {
        primaryPhoneNumber: phone.number,
        primaryPhoneCallingCode: phone.callingCode,
        primaryPhoneCountryCode: phone.countryCode,
        additionalPhones: [],
      }
    : null;

const link = (url: string | null | undefined) => {
  const value = text(url);
  return value ? { primaryLinkUrl: value, primaryLinkLabel: '', secondaryLinks: [] } : null;
};

// Dealvelden uit de gekoppelde persoon en het bedrijf, voor deals zonder lead.
export const dealFieldsFromContact = ({ pointOfContact: person, company }: Contact): Record<string, unknown> => {
  const firstName = person?.name?.firstName?.trim() ?? '';
  const lastName = person?.name?.lastName?.trim() ?? '';
  const email = text(person?.emails?.primaryEmail);
  const fields: Record<string, unknown> = {
    contactNaam: /\p{L}/u.test(`${firstName}${lastName}`) ? { firstName, lastName } : null,
    contactFunctie: text(person?.jobTitle),
    contactEmail: email ? { primaryEmail: email, additionalEmails: [] } : null,
    contactTelefoon: phoneField(phonesOf(person?.phones ?? null).find(isMobile)),
    contactLinkedin: link(person?.linkedinLink?.primaryLinkUrl),
    bedrijfsnaam: text(company?.name),
    website: link(company?.domainName?.primaryLinkUrl),
    vastNummer: phoneField(phonesOf(company?.vastNummer ?? null)[0]),
    plaats: text(company?.address?.addressCity),
    sector: text(company?.sector),
    kvkNummer: text(company?.kvkNummer),
  };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== null));
};
